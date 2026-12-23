// ---------- クラゲ の道具 ----------
const JF = {
  deep: '#0e3558', sea: '#1c6aa3', seaLt: '#58a9d8', wall: '#1d2b40', floor: '#33455f',
  jelly: '#eaf5ff', jellyEdge: '#9fcdf0', ring: '#f08fb8', arm: '#f7c7dd',
  polyp: '#ffdcb8', polypDk: '#d98a4e', plan: '#ffe9c4', planDk: '#d9a35c',
  rock: '#8a93a0', rockDk: '#5c6672', cold: '#3f86d6', warm: '#f0903c',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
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
// うみの なか
function seaBg(t, { top = JF.seaLt, bot = JF.deep } = {}) {
  let s = `<linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${JF.sea}"/><stop offset="1" stop-color="${bot}"/></linearGradient><rect width="1920" height="1080" fill="url(#seaG)"/>`;
  for (let i = 0; i < 14; i++) { const x = rnd(i, 1) * 1920 + Math.sin(t * 1.3 + i) * 10, y = 1080 - ((t * 36 * (0.5 + rnd(i, 2)) + rnd(i, 3) * 1080) % 1080);
    s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(5 + rnd(i, 4) * 9)}" fill="none" stroke="#fff" stroke-width="3" opacity="0.28"/>`; }
  return s;
}
// いわ（y から したを うめる）
const ground = (y = 730) => `<path d="M 0 ${y + 30} Q 240 ${y - 16} 520 ${y + 8} Q 900 ${y - 18} 1240 ${y + 6} Q 1600 ${y - 14} 1920 ${y + 22} L 1920 1080 L 0 1080 Z" fill="${JF.rock}" stroke="${JF.rockDk}" stroke-width="8"/>` +
  [[180, 70], [520, 120], [980, 90], [1380, 130], [1720, 80]].map(([x, d]) => `<path d="M ${x} ${y + d} q 40 -16 80 0" fill="none" stroke="${JF.rockDk}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`).join('');

// ---- ミズクラゲ（よこから。げんてん＝かさの ふちの まんなか。かさの てっぺんが うえ）。p = ひらきぐあい 0〜1 ----
function jelly(t, { p = 1, ph = 0 } = {}) {
  const rx = 136 + 30 * p, ry = 150 - 30 * p;
  let s = '';
  for (let i = -10; i <= 10; i++) { const x = i / 10 * rx * 0.95, sw = Math.sin(t * 2.2 + i * 0.9 + ph) * 7;
    s += `<path d="M ${F1(x)} 4 q ${F1(sw)} 22 ${F1(-sw * 0.5)} ${F1(40 + 8 * (1 - p))}" fill="none" stroke="${JF.jellyEdge}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>`; }
  [-62, -22, 22, 62].forEach((x, i) => { const sw = Math.sin(t * 1.7 + i * 1.3 + ph) * 14;
    s += `<path d="M ${F1(x * 0.5)} 6 Q ${F1(x * 0.8 + sw)} ${F1(70)} ${F1(x * 0.7 - sw * 0.6)} ${F1(128 + 10 * (1 - p))}" fill="none" stroke="${JF.arm}" stroke-width="18" stroke-linecap="round" opacity="0.78"/>`; });
  const dome = `M ${F1(-rx)} 6 C ${F1(-rx)} ${F1(-ry * 1.36)} ${F1(rx)} ${F1(-ry * 1.36)} ${F1(rx)} 6 Q 0 34 ${F1(-rx)} 6 Z`;
  s += `<path d="${dome}" fill="${JF.jelly}" fill-opacity="0.86" stroke="${JF.jellyEdge}" stroke-width="7" stroke-linejoin="round"/>`;
  [[-56, 0.40, 30], [56, 0.40, 30], [-19, 0.60, 24], [19, 0.60, 24]].forEach(([x, f, r]) => { s += `<ellipse cx="${F1(x * rx / 150)}" cy="${F1(-ry * f)}" rx="${r}" ry="${F1(r * 0.72)}" fill="none" stroke="${JF.ring}" stroke-width="9" opacity="0.85"/>`; });
  s += `<path d="M ${F1(-rx * 0.66)} ${F1(-ry * 0.62)} Q ${F1(-rx * 0.4)} ${F1(-ry * 0.95)} ${F1(-rx * 0.05)} ${F1(-ry * 0.98)}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`;
  return s;
}
// ---- うえから みた エフィラ〜クラゲ（はんけい 100）。k = 0 ほしがた → 1 まるい かさ ----
function ephyTop(k, { rings = null } = {}) {
  const N = 8, pts = [];
  for (let i = 0; i < 320; i++) { const a = i / 320 * Math.PI * 2, u = (a / (Math.PI * 2) * N) % 1, d = Math.abs(u - 0.5) * 2;
    const gap = Math.pow(d, 2.4) * 0.64, tip = Math.max(0, 1 - d / 0.2) * 0.17, r = 100 * (1 - (1 - k) * (gap + tip));
    pts.push(F1(Math.cos(a) * r) + ' ' + F1(Math.sin(a) * r)); }
  let s = `<path d="M ${pts.join(' L ')} Z" fill="${JF.jelly}" fill-opacity="0.92" stroke="${JF.jellyEdge}" stroke-width="5" stroke-linejoin="round"/>`;
  const ro = rings === null ? k : rings;
  s += `<circle r="${F1(lerp(20, 12, k))}" fill="${JF.arm}" opacity="${F1(0.9 - 0.5 * ro)}"/>`;
  if (ro > 0) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { s += `<circle cx="${a * 27}" cy="${b * 27}" r="19" fill="none" stroke="${JF.ring}" stroke-width="7" opacity="${F1(ro * 0.9)}"/>`; });
  return s;
}
// ---- おさら 1まい（よこから）。cup = 1 ふちが うえ（おさら）→ -1 ふちが した（かさ）。w = はんぶんの はば ----
function dish(w = 96, cup = 1) {
  const c = cup;
  const d = `M ${-w} ${F1(-13 * c)} Q 0 ${F1(1 * c)} ${w} ${F1(-13 * c)} Q ${w + 15} ${F1(-3 * c)} ${w - 10} ${F1(9 * c)} Q 0 ${F1(25 * c)} ${-w + 10} ${F1(9 * c)} Q ${-w - 15} ${F1(-3 * c)} ${-w} ${F1(-13 * c)} Z`;
  let s = `<path d="${d}" fill="${JF.jelly}" stroke="${JF.jellyEdge}" stroke-width="5" stroke-linejoin="round"/>`;
  [-0.78, -0.42, 0, 0.42, 0.78].forEach(f => { s += `<line x1="${F1(f * w)}" y1="${F1((-13 + 13 * (1 - f * f)) * c)}" x2="${F1(f * w * 0.96)}" y2="${F1((-4 + 12 * (1 - f * f)) * c)}" stroke="${JF.jellyEdge}" stroke-width="4" stroke-linecap="round"/>`; });
  return s;
}
// ---- ポリプ／ストロビラ（げんてん＝ねもと。うえに のびる）----
//   h = たかさ、tent = しょくしゅ 0〜1、k = くびれ 0〜1、n = おさらの かず、gone = うえから はがれた かず
function polyp(t, { h = 170, tent = 1, k = 0, n = 7, gone = 0, w = 50 } = {}) {
  let s = `<ellipse cx="0" cy="0" rx="${w * 0.9}" ry="14" fill="${JF.polypDk}"/>`;
  const stalk = k > 0 ? lerp(h, Math.max(60, h * 0.2), k) : h;        // くびれが 入ると、したは みじかい え に なる
  const top = -h;
  if (k < 1) {
    const d = `M ${F1(-w * 0.36)} 0 Q ${F1(-w * 0.5)} ${F1(top * 0.5)} ${-w} ${F1(top)} L ${w} ${F1(top)} Q ${F1(w * 0.5)} ${F1(top * 0.5)} ${F1(w * 0.36)} 0 Z`;
    s += `<path d="${d}" fill="${JF.polyp}" stroke="${JF.polypDk}" stroke-width="6" stroke-linejoin="round" opacity="${F1(1 - k)}"/>`;
  }
  if (k > 0) {
    s += g(`<path d="M ${F1(-w * 0.36)} 0 Q ${F1(-w * 0.42)} ${F1(-stalk * 0.5)} ${F1(-w * 0.6)} ${F1(-stalk)} L ${F1(w * 0.6)} ${F1(-stalk)} Q ${F1(w * 0.42)} ${F1(-stalk * 0.5)} ${F1(w * 0.36)} 0 Z" fill="${JF.polyp}" stroke="${JF.polypDk}" stroke-width="6" stroke-linejoin="round"/>`, { o: k });
    const sp = (h - stalk) / n;
    for (let i = n - 1; i >= gone; i--) { const y = -stalk - sp * (n - 1 - i) - sp * 0.45; s += g(g(dish(96, 1), { s: w / 62 * lerp(0.9, 1.06, (n - i) / n) }), { y, o: k }); }
  }
  if (tent > 0) for (let i = 0; i < 9; i++) { const a = lerp(-1.25, 1.25, i / 8), len = (70 + 14 * Math.sin(i * 2.1)) * tent, sw = Math.sin(t * 2 + i) * 10 * tent;
    const x0 = lerp(-w * 0.9, w * 0.9, i / 8), x1 = x0 + Math.sin(a) * len, y1 = top - Math.cos(a) * len;
    s += `<path d="M ${F1(x0)} ${F1(top + 2)} Q ${F1((x0 + x1) / 2 + sw)} ${F1((top + y1) / 2)} ${F1(x1)} ${F1(y1)}" fill="none" stroke="${JF.polypDk}" stroke-width="13" stroke-linecap="round" opacity="${F1(Math.min(1, tent * 2))}"/><path d="M ${F1(x0)} ${F1(top + 2)} Q ${F1((x0 + x1) / 2 + sw)} ${F1((top + y1) / 2)} ${F1(x1)} ${F1(y1)}" fill="none" stroke="${JF.polyp}" stroke-width="7" stroke-linecap="round" opacity="${F1(Math.min(1, tent * 2))}"/>`; }
  if (k < 1) s += `<ellipse cx="0" cy="${F1(top)}" rx="${w * 0.9}" ry="12" fill="${JF.polyp}" stroke="${JF.polypDk}" stroke-width="5" opacity="${F1(1 - k)}"/><ellipse cx="0" cy="${F1(top)}" rx="${w * 0.3}" ry="6" fill="${JF.polypDk}" opacity="${F1(1 - k)}"/>`;
  return s;
}
// プラヌラ（みぎへ およぐ。げんてん＝まんなか）
const planula = t => { let s = '';
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = Math.cos(a) * 62, y = Math.sin(a) * 34, wv = Math.sin(t * 14 + i * 1.7) * 6;
    s += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x * 1.22 - 8 + wv)}" y2="${F1(y * 1.5)}" stroke="${JF.planDk}" stroke-width="4" stroke-linecap="round"/>`; }
  return s + `<ellipse rx="62" ry="34" fill="${JF.plan}" stroke="${JF.planDk}" stroke-width="6"/><ellipse cx="-14" cy="-10" rx="22" ry="9" fill="#fff" opacity="0.6"/>`; };
// イソギンチャク
const anemone = t => { let s = '';
  for (let i = 0; i < 13; i++) { const a = lerp(-1.35, 1.35, i / 12), len = 96 + 16 * Math.sin(i * 1.9), sw = Math.sin(t * 2 + i) * 9, x0 = lerp(-80, 80, i / 12), x1 = x0 + Math.sin(a) * len, y1 = -120 - Math.cos(a) * len;
    s += `<path d="M ${F1(x0)} -118 Q ${F1((x0 + x1) / 2 + sw)} ${F1((-120 + y1) / 2)} ${F1(x1)} ${F1(y1)}" fill="none" stroke="#e0607e" stroke-width="15" stroke-linecap="round"/>`; }
  return s + `<path d="M -70 0 Q -96 -60 -88 -120 L 88 -120 Q 96 -60 70 0 Z" fill="#f28aa0" stroke="#c84a68" stroke-width="6" stroke-linejoin="round"/><ellipse cx="0" cy="-120" rx="88" ry="14" fill="#f7a8b8" stroke="#c84a68" stroke-width="5"/>`; };
// おんどけい（lv = 0〜1）
const thermo = (lv, col) => `<rect x="-20" y="-150" width="40" height="230" rx="20" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cy="100" r="44" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cy="100" r="32" fill="${col}"/><rect x="-10" y="${F1(80 - 210 * lv)}" width="20" height="${F1(210 * lv + 10)}" rx="8" fill="${col}"/>` +
  [-110, -60, -10, 40].map(y => `<line x1="28" y1="${y}" x2="46" y2="${y}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`).join('');
const snow = (s = 1, col = JF.cold) => `<g transform="scale(${s})">` + [0, 60, 120].map(a => `<g transform="rotate(${a})"><line y1="-40" y2="40" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="M -12 -28 L 0 -18 L 12 -28 M -12 28 L 0 18 L 12 28" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/></g>`).join('') + '</g>';
const starShape = (r, col) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; p.push(F1(Math.cos(a) * q) + ' ' + F1(Math.sin(a) * q)); } return `<path d="M ${p.join(' L ')} Z" fill="${col}" stroke="#c98f00" stroke-width="5" stroke-linejoin="round"/>`; };
const flowerShape = (r, col) => [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="0" cy="${-r * 0.56}" rx="${r * 0.3}" ry="${r * 0.46}" fill="${col}" stroke="#c8587c" stroke-width="5" transform="rotate(${i * 60})"/>`).join('') + `<circle r="${r * 0.26}" fill="#ffd95a" stroke="#c98f00" stroke-width="4"/>`;
// オタマジャクシ（みぎむき）と カエル
const tadpole = () => `<path d="M -30 0 Q -90 -30 -150 0 Q -90 30 -30 0 Z" fill="#6b5a45"/><ellipse rx="52" ry="40" fill="#4a3c2c"/><circle cx="26" cy="-12" r="8" fill="#fff"/><circle cx="28" cy="-12" r="4" fill="${C.ink}"/>`;
const frog = () => `<ellipse cx="-46" cy="34" rx="46" ry="20" fill="#3f8f4a"/><ellipse cx="46" cy="34" rx="46" ry="20" fill="#3f8f4a"/><ellipse rx="70" ry="52" fill="#5cb85c" stroke="#2f7a3a" stroke-width="6"/><circle cx="-34" cy="-48" r="22" fill="#5cb85c" stroke="#2f7a3a" stroke-width="6"/><circle cx="34" cy="-48" r="22" fill="#5cb85c" stroke="#2f7a3a" stroke-width="6"/><circle cx="-34" cy="-50" r="9" fill="${C.ink}"/><circle cx="34" cy="-50" r="9" fill="${C.ink}"/><path d="M -30 2 Q 0 24 30 2" fill="none" stroke="#2f7a3a" stroke-width="6" stroke-linecap="round"/>`;
const wtext = (x, y, str, o = {}) => ctext(x, y, str, { w: 900, fill: '#fff', ...o, extra: `stroke="${JF.deep}" stroke-width="${Math.round((o.size || 48) * 0.26)}" paint-order="stroke" stroke-linejoin="round"` });

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c1 = cue(1), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${JF.wall}"/><clipPath id="tankC"><rect x="90" y="110" width="1740" height="700" rx="46"/></clipPath><g clip-path="url(#tankC)">${seaBg(t)}`;
    [[470, 430, 1.25, 0], [1030, 340, 0.9, 1.7], [1540, 270, 0.6, 3.1], [840, 660, 0.5, 4.4]].forEach(([x, y, s, ph]) => {
      const p = 0.5 + 0.5 * Math.sin(t * 1.9 + ph), bob = Math.cos(t * 1.9 + ph) * 16 * s + Math.sin(t * 0.5 + ph) * 12;
      out += g(jelly(t, { p, ph }), { x, y: y + bob, s });
    });
    out += `</g><rect x="90" y="110" width="1740" height="700" rx="46" fill="none" stroke="#0f1826" stroke-width="18"/><rect y="860" width="1920" height="220" fill="${JF.floor}"/>` + topBadge(true);
    out += pop(badge('ひらいて、とじて', { fill: C.accent, size: 46, pad: 38 }), t, mid(1, 0.3), 1180, 720, { end: cue(2) - 0.2 });
    out += kidShow('S', t, 1640, 856, { s: 0.55, start: cue(2) - 1.3, n: 0, look: [-6, -4], side: 'left' });
    [[300, 250, 120, -12], [1320, 230, 130, 10], [700, 560, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: '#ffd95a', extra: `stroke="${JF.deep}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${JF.sea}">クラゲ</tspan>の あかちゃんは、</text>`, { x: 960, y: 330, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">さいしょから <tspan fill="${C.red}">かさ</tspan>の かたち？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 2) }), { s: 0.8 }), t, t0 + 1.8, 960, 720);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'クラゲの あかちゃんは どんな かたち？', { size: 58, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'さいしょから、ちいさな かさの かたち'], ['②', 'オタマジャクシのように、しっぽが ある'], ['③', 'いわに ついた おさらの とうから、はがれる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(`<circle r="120" fill="${JF.sea}"/>` + g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 2) }), { y: 20, s: 0.5 }), t, cue(0) + 0.6, 1680, 300);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. プラヌラ から ポリプへ
SCENES.push({
  id: 'polyp',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), GY = 740, PX = 900;
    let out = seaBg(t) + ground(GY) + topBadge(true);
    // オスと メス
    const jO = 1 - prog(t, c1 + 0.2, 0.6);
    if (jO > 0) {
      out += g(g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 1.9) }), { x: 330, y: 330 + Math.cos(t * 1.9) * 8, s: 0.62 }) + g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 1.9 + 2), ph: 2 }), { x: 640, y: 290 + Math.cos(t * 1.9 + 2) * 8, s: 0.62 }) +
        wtext(330, 480, 'オス', { size: 44 }) + wtext(640, 440, 'メス', { size: 44 }), { o: Math.min(jO, prog(t, c0 + 0.1, 0.4)) });
      const eg = prog(t, c0 + 1.6, 0.5) * jO;
      [[470, 470], [500, 500], [530, 468], [556, 506]].forEach(([x, y], i) => { out += `<circle cx="${x}" cy="${F1(y + Math.sin(t * 2 + i) * 4)}" r="10" fill="${JF.plan}" stroke="${JF.planDk}" stroke-width="3" opacity="${F1(eg)}"/>`; });
      out += g(wtext(516, 560, 'たまご', { size: 38 }), { o: eg });
    }
    // プラヌラ
    const A = [900, 360], B = [PX, GY - 40], ts = c1 + 0.4, te = cueE(1) - 1.2, u = eio(prog(t, ts, te - ts));
    const pos = uu => [lerp(A[0], B[0], uu) + Math.sin(uu * Math.PI * 2) * 300, lerp(A[1], B[1], uu) - Math.sin(uu * Math.PI) * 40];
    const [px, py] = pos(u), [qx, qy] = pos(Math.min(1, u + 0.01));
    const moving = u > 0 && u < 0.99, ang = moving ? Math.atan2(qy - py, qx - px) * 180 / Math.PI : (u >= 0.99 ? 90 : 0);
    const plO = Math.min(prog(t, mid(0, 0.5), 0.4), 1 - prog(t, c2 + 0.2, 0.6));
    const drift = u <= 0 ? Math.sin(t * 2) * 12 : 0;
    out += g(planula(t), { x: px + drift, y: py, r: ang, s: 1.0, o: plO });
    out += tag(A[0] + drift, A[1] - 40, 1220, 220, 'プラヌラ', win(t, mid(0, 0.6), c1 + 0.3, 0.3), { col: JF.planDk, size: 54 });
    out += pop(badge('くっつく', { fill: C.accent, size: 50, pad: 40 }), t, te + 0.1, PX + 330, GY - 110, { end: c2 - 0.1 });
    // ポリプ
    const gk = eio(prog(t, c2 + 0.2, 1.6)), tn = eio(prog(t, c2 + 1.4, 1.4));
    if (gk > 0) out += g(polyp(t, { h: lerp(30, 170, gk), tent: tn, w: lerp(30, 50, gk) }), { x: PX, y: GY, s: 1.7 });
    out += tag(PX + 60, GY - 200, 1330, 200, 'ポリプ', win(t, mid(2, 0.35), c3 - 0.2, 0.3), { col: JF.polypDk, size: 56 });
    out += pop(badge('やく 1ミリメートル', { fill: C.ink, size: 48, pad: 40 }), t, mid(2, 0.62), 1400, 420, { end: c3 - 0.2 });
    out += tag(PX - 70, GY - 360, 420, 240, 'しょくしゅ', win(t, mid(2, 0.34), c3 - 0.2, 0.3), { col: JF.polypDk, size: 46 });
    // くちが うえ
    const mO = win(t, c3 + 0.5, 1e9, 0.3);
    out += g(arrow2(PX, GY - 310, PX, GY - 470 - Math.sin(t * 4) * 8, C.red, 14), { o: mO });
    out += tag(PX, GY - 292, 420, 300, 'くちが うえ', mO, { col: C.red, size: 50 });
    out += pop(badge('くっついた まま くらす', { fill: C.accent, size: 44, pad: 36 }), t, mid(3, 0.3), 420, 520);
    out += pop(card(520, 440) + g(anemone(t), { y: 110, s: 1.0 }) + ctext(0, 172, 'イソギンチャク みたい', { size: 38, w: 900, fill: '#c84a68' }), t, mid(3, 0.62), 1500, 400);
    return out;
  },
});

// 4. わかれて ふえる
SCENES.push({
  id: 'split',
  draw(t) {
    const c0 = cue(0), GY = 740;
    let out = seaBg(t) + ground(GY) + topBadge(true);
    const xs = [760, 520, 1000, 280, 1240];
    out += `<path d="M ${lerp(760, 280, eio(prog(t, c0 + 0.8, 2.4)))} ${GY - 4} L ${lerp(760, 1240, eio(prog(t, c0 + 0.8, 2.4)))} ${GY - 4}" stroke="${JF.polypDk}" stroke-width="14" stroke-linecap="round"/>`;
    xs.forEach((x, i) => { const k = i === 0 ? 1 : back(prog(t, c0 + 0.9 + (i - 1) * 0.6, 0.7));
      if (k > 0) out += g(polyp(t + i, { h: 170 * Math.max(k, 0.05), tent: clamp(k), w: 50 }), { x, y: GY, s: i === 0 ? 1.3 : 1.1 }); });
    out += pop(badge('わかれて ふえる', { fill: C.accent, size: 58, pad: 46 }), t, mid(0, 0.35), 760, 190);
    out += kidShow('K', t, 1640, 820, { s: 0.7, start: cue(1) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. おさらの とう（ストロビラ）
const platesIcon = () => { let s = ''; for (let i = 0; i < 6; i++) s += `<g transform="translate(0 ${90 - i * 34})"><path d="M -120 0 Q -108 34 -44 40 L 44 40 Q 108 34 120 0 Z" fill="#dfe7ee" stroke="#8fa3b5" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="120" ry="17" fill="#fff" stroke="#8fa3b5" stroke-width="5"/></g>`; return s; };
SCENES.push({
  id: 'tower',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), GY = 760, PX = 760;
    const cool = eio(prog(t, c0 + 0.6, 2.4));
    let out = seaBg(t, { top: mix(JF.seaLt, '#7fb6ee', cool), bot: mix(JF.deep, '#0a2350', cool) }) + ground(GY) + topBadge(true);
    // みずが つめたく
    const thO = win(t, c0 + 0.2, c3 - 0.2, 0.4);
    out += g(card(360, 470) + g(thermo(lerp(0.85, 0.22, cool), mix(JF.warm, JF.cold, cool)), { x: -70, y: -40, s: 1.0 }) + g(snow(1.1), { x: 86, y: -70 + Math.sin(t * 2) * 6, o: cool }) + ctext(0, 176, 'みずが つめたく', { size: 36, w: 900, fill: JF.cold }), { x: 250, y: 420, o: thO });
    // のびる → くびれ → とう
    const st = eio(prog(t, mid(0, 0.5), 2.2)), kk = eio(prog(t, c1 + 0.5, cueE(1) - c1 + 1.0)), h = lerp(170, 400, st);
    out += g(polyp(t, { h, tent: 1 - 0.75 * kk, k: kk, n: 7, w: 50 }), { x: PX, y: GY, s: 1.2 });
    out += g(arrow2(PX + 170, GY - 120, PX + 170, GY - 120 - 300 * st, '#fff', 14), { o: win(t, mid(0, 0.5), c1 - 0.1, 0.3) });
    out += pop(badge('たてに のびる', { fill: C.accent, size: 48, pad: 38 }), t, mid(0, 0.55), PX + 440, 300, { end: c1 - 0.1 });
    const nO = win(t, c1 + 0.6, c2 - 0.2, 0.3);
    [0, 1, 2].forEach(i => { const y = GY - (190 + i * 110); out += g(arrow2(PX + 250 - Math.sin(t * 4) * 8, y, PX + 150, y, C.red, 12), { o: nO }); });
    out += pop(badge('よこむきの くびれ', { fill: C.red, size: 48, pad: 38 }), t, c1 + 0.9, PX + 500, 440, { end: c2 - 0.2 });
    out += tag(PX + 70, GY - 430, PX + 20, 130, 'ストロビラ', win(t, mid(2, 0.45), 1e9, 0.3), { col: JF.polypDk, size: 54 });
    out += pop(card(440, 440) + g(platesIcon(), { y: -10, s: 1.0 }) + ctext(0, 178, 'おさらの とう みたい', { size: 36, w: 900, fill: C.blueUi }), t, c2 + 0.4, 1480, 380, { end: c3 - 0.2 });
    out += pop(badge('やく 3ミリメートル', { fill: C.ink, size: 46, pad: 38 }), t, mid(2, 0.5), 1480, 680, { end: c3 - 0.2 });
    // すいぞくかんの くふう
    const pO = prog(t, c3 + 0.1, 0.4);
    if (pO > 0) {
      const mv = eio(prog(t, mid(3, 0.3), 2.4)), bx = lerp(-190, 190, mv), by = 40 - Math.sin(mv * Math.PI) * 250, done = prog(t, mid(3, 0.3) + 2.6, 1.2);
      const tank = (x, col, lab, lc) => `<rect x="${x - 150}" y="-70" width="300" height="250" rx="14" fill="${col}" stroke="#35506b" stroke-width="8"/><rect x="${x - 150}" y="-70" width="300" height="26" fill="#fff" opacity="0.55"/>` + ctext(x, 222, lab, { size: 38, w: 900, fill: lc });
      const board = `<rect x="-12" y="-90" width="24" height="180" rx="6" fill="#8a6a45" stroke="#5c4428" stroke-width="5"/>` + [-50, 0, 50].map(y => g(polyp(t, { h: lerp(120, 200, done), tent: 1 - 0.7 * done, k: done, n: 5, w: 44 }), { x: 12, y, r: 90, s: 0.3 })).join('');
      out += g(card(820, 600) + ctext(0, -240, 'ポリプの ついた いたを うつす', { size: 40, w: 900, fill: C.ink }) + tank(-190, '#bfe6f0', 'もとの すいそう', C.muted) + tank(190, '#8fbdf0', 'つめたい すいそう', JF.cold) + g(snow(0.6), { x: 300, y: -112 }) +
        g(board, { x: bx, y: by }) + g(arrow2(-90, -150, 90, -150, C.red, 12), { o: 1 - done }), { x: 1440, y: 430, o: pO });
    }
    return out;
  },
});

// 6. 1まいずつ エフィラ
SCENES.push({
  id: 'ephyra',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 770, PX = 600, S = 1.2, N = 7, H = 400, STK = 80;
    let out = seaBg(t, { top: '#7fb6ee', bot: '#0a2350' }) + ground(GY) + topBadge(true);
    const rel = [mid(0, 0.45), mid(0, 0.45) + 2.6, c1 + 0.6, c1 + 3.4, c2 + 0.8, c2 + 3.2];
    const rest = [[1000, 290], [300, 300], [1330, 400], [260, 560], [1010, 560], [1560, 250]];
    const gone = rel.filter(r => t >= r).length;
    out += g(polyp(t, { h: H, tent: 0, k: 1, n: N, gone, w: 50 }), { x: PX, y: GY, s: S });
    const sp = (H - STK) / N;
    rel.forEach((r, i) => {
      if (t < r) return;
      const y0 = GY - (STK + sp * (N - 1 - i) + sp * 0.45) * S, [rx2, ry2] = rest[i], D = 3.2, u = eio(prog(t, r, D));
      const pos = uu => [lerp(PX, rx2, uu), lerp(y0, ry2, uu) - Math.sin(uu * Math.PI) * 70];
      const [x, y] = pos(u), [x2, y2] = pos(Math.min(1, u + 0.02));
      const flip = eio(prog(t, r + 0.2, 0.9)), pulse = Math.sin((t - r) * 5.5 + i);
      const cup = lerp(1, -2.2 - 0.6 * pulse, flip);
      const heading = u < 0.98 ? Math.atan2(x2 - x, -(y2 - y)) * 180 / Math.PI * flip : 0;
      const hov = u >= 1 ? Math.sin(t * 1.6 + i) * 10 : 0;
      out += g(g(dish(96, cup), { s: 50 / 62 * S * (1 + 0.06 * pulse * flip) }), { x, y: y + hov, r: heading * (1 - prog(t, r + D - 0.6, 0.6)) });
    });
    out += g(arrow2(PX + 190, GY - 420, PX + 190, GY - 520 - Math.sin(t * 4) * 8, C.red, 14), { o: win(t, c0 + 0.4, mid(0, 0.45) + 1.0, 0.3) });
    out += pop(badge('うえから じゅんに', { fill: C.red, size: 46, pad: 38 }), t, c0 + 0.6, PX + 420, GY - 330, { end: c1 - 0.2 });
    out += tag(1000 + 40, 290 - 20, 1330, 170, 'エフィラ', win(t, mid(1, 0.5), 1e9, 0.3), { col: JF.sea, size: 56 });
    out += pop(badge('クラゲの あかちゃん', { fill: JF.sea, size: 46, pad: 38 }), t, mid(1, 0.65), 1300, 700, { end: c2 - 0.1 });
    out += pop(badge('やく 2ミリメートル', { fill: C.ink, size: 46, pad: 38 }), t, c2 + 0.3, 1200, 664);
    out += pop(badge('1つの とうから なんびきも', { fill: C.accent, size: 44, pad: 36 }), t, mid(2, 0.5), 1200, 756);
    out += kidShow('B', t, 1680, 840, { s: 0.55, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. ほしがた から まるい かさへ
SCENES.push({
  id: 'round',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), EX = 620, EY = 500;
    let out = seaBg(t, { top: '#7fb6ee', bot: '#0a2350' }) + topBadge(true);
    const k = eio(prog(t, c2 + 0.8, cueE(2) - c2 - 1.2)), sc = 2.5 + 0.05 * Math.sin(t * 3);
    out += g(wtext(EX, 180, 'うえから みた エフィラ', { size: 40 }), { o: 1 - prog(t, c2 + 0.4, 0.4) });
    out += g(ephyTop(k), { x: EX, y: EY, s: sc, r: 22.5 });
    const nO = win(t, c0 + 0.6, c1 - 0.2, 0.3), gapR = 100 * (1 - 0.64) * 2.5;
    [0, 3, 5].forEach(i => { const a = (i * 45 + 22.5) * Math.PI / 180, r1 = gapR + 190 + Math.sin(t * 4) * 8, r0 = gapR + 20;
      out += g(arrow2(EX + Math.cos(a) * r1, EY + Math.sin(a) * r1, EX + Math.cos(a) * r0, EY + Math.sin(a) * r0, C.red, 13), { o: nO }); });
    out += pop(badge('ふかい きれこみ', { fill: C.red, size: 54, pad: 44 }), t, mid(0, 0.4), 1420, 300, { end: c1 - 0.2 });
    out += pop(card(700, 400) + g(starShape(110, '#ffd95a'), { x: -160, y: -30 }) + g(flowerShape(110, '#f7a8c4'), { x: 160, y: -30 }) + ctext(-160, 140, 'ほし', { size: 46, w: 900 }) + ctext(160, 140, 'はな', { size: 46, w: 900 }), t, c1 + 0.5, 1440, 440, { end: c2 - 0.1 });
    out += pop(badge('すきまが うまる', { fill: C.accent, size: 52, pad: 42 }), t, c2 + 1.0, 1400, 330, { end: c3 - 0.2 });
    out += pop(badge('まるい かさへ', { fill: JF.sea, size: 52, pad: 42 }), t, mid(2, 0.7), 1400, 480, { end: c3 - 0.2 });
    // 2かげつで 10センチ
    const pO = prog(t, c3 + 0.1, 0.4);
    if (pO > 0) {
      const gr = eio(prog(t, mid(3, 0.3), 2.2));
      out += g(card(800, 640) + ctext(0, -262, 'ある すいぞくかんの ミズクラゲ', { size: 38, w: 900, fill: C.muted }) +
        `<rect x="-340" y="-210" width="680" height="330" rx="24" fill="${JF.sea}"/>` + g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 2) }), { x: 0, y: -10, s: lerp(0.12, 1.0, gr) }) +
        g(`<line x1="-166" y1="150" x2="166" y2="150" stroke="${C.ink}" stroke-width="6"/><line x1="-166" y1="134" x2="-166" y2="166" stroke="${C.ink}" stroke-width="6"/><line x1="166" y1="134" x2="166" y2="166" stroke="${C.ink}" stroke-width="6"/>` + ctext(0, 196, 'やく 10センチメートル', { size: 42, w: 900, fill: C.ink }), { o: prog(t, mid(3, 0.3) + 2.0, 0.4) }) +
        ctext(0, 266, 'うまれて やく 2かげつ', { size: 44, w: 900, fill: C.red }), { x: 1440, y: 440, o: pO });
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
      const CX = 960, CY = 330, NX = -590, L1 = 'いわに ついた おさらの とうから、はがれて うまれる', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const st = [[520, 'ポリプ', polyp(t, { h: 170, w: 50 }), 0.62, 90], [840, 'ストロビラ', polyp(t, { h: 400, tent: 0.25, k: 1, n: 7, w: 50 }), 0.42, 90], [1130, 'エフィラ', g(ephyTop(0), { s: 0.62, r: 22.5 }), 1, 0], [1440, 'クラゲ', g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 2) }), { s: 0.5 }), 1, 30]];
      let row = `<rect x="330" y="450" width="1300" height="330" rx="34" fill="${JF.sea}"/>`;
      st.forEach(([x, lab, art, s, dy], i) => { row += pop(g(art, { y: dy, s }) , t, 2.0 + i * 0.7, x, 590) + g(wtext(x, 736, lab, { size: 36 }), { o: prog(t, 2.2 + i * 0.7, 0.3) });
        if (i < 3) row += g(arrow2(x + 110, 600, x + 180, 600, '#fff', 10), { o: prog(t, 2.4 + i * 0.7, 0.3) }); });
      a += g(row, { o: prog(t, 1.8, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'すいぞくかんで、そだちかたの しゃしんを さがす', cue(1)],
        [dot(C.accent), 'とうの いちばん うえと、はなれた 1ぴきを くらべる', cue(2)],
        [dot(C.ochre), 'おおきな クラゲの かさの ふちとも みくらべる', cue(3)],
        [dot(C.redUi), 'カエルも クラゲも、すがたを かえて そだつ', cue(4)],
        [dot(C.blueUi), 'うみの クラゲは さわらないで、みるだけ', cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 310 + i * 98); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: JF.sea });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + [[-170, 'ポリプ', polyp(t, { h: 170 }), 0.5], [0, 'ストロビラ', polyp(t, { h: 400, tent: 0.25, k: 1 }), 0.36], [170, 'エフィラ', g(ephyTop(0), { y: -70, s: 0.6, r: 22.5 }), 1]].map(([x, lab, art, s]) => `<rect x="${x - 76}" y="-150" width="152" height="250" rx="10" fill="#0e3558" stroke="#fff" stroke-width="6"/>` + g(art, { x, y: 80, s }) + wtext(x, 140, lab, { size: 26 })).join('') + wtext(0, -200, 'そだちかたの しゃしん', { size: 38 }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const pu = 6 * Math.sin(t * 4);
        b += g(cd() + g(polyp(t, { h: 400, tent: 0, k: 1 }), { x: -130, y: 230, s: 0.85 }) + g(dish(96, -1.5), { x: 130, y: -40, s: 1.0 }) + `<circle cx="-130" cy="-76" r="${F1(84 + pu)}" fill="none" stroke="#ffd95a" stroke-width="8"/><circle cx="130" cy="-40" r="${F1(100 + pu)}" fill="none" stroke="#ffd95a" stroke-width="8" opacity="${prog(t, mid(2, 0.4), 0.3)}"/>` + wtext(130, 110, 'はなれた 1ぴき', { size: 30 }) + wtext(60, -206, 'ふちの きれこみは？', { size: 38, fill: '#ffd95a' }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(cd() + g(ephyTop(0), { x: -140, y: -50, s: 0.95, r: 22.5 }) + g(ephyTop(1), { x: 130, y: -30, s: 1.3 }) + g(arrow2(-30, -40, 10, -40, '#fff', 10), {}) + wtext(-140, 100, 'エフィラ', { size: 32 }) + wtext(130, 140, 'おおきな クラゲ', { size: 32 }) + wtext(0, 208, 'きれこみは うまった？', { size: 36, fill: '#ffd95a' }), { x: PX, y: PY, o: p3 });
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) { const sw = prog(t, mid(4, 0.5), 0.4);
        b += g(card(W, H, { fill: '#eef5e2' }) + g(tadpole(), { x: -110, y: -150, s: 0.62 }) + g(arrow2(-30, -150, 40, -150, C.ink, 9), {}) + g(frog(), { x: 150, y: -150, s: 0.78 }) + ctext(0, -60, 'およぐ かたち → とぶ かたち', { size: 30, w: 900, fill: C.accent }) +
          g(`<rect x="-250" y="-10" width="500" height="250" rx="20" fill="${JF.sea}"/>` + g(polyp(t, { h: 170 }), { x: -130, y: 150, s: 0.55 }) + g(arrow2(-40, 80, 30, 80, '#fff', 9), {}) + g(jelly(t, { p: 0.5 + 0.5 * Math.sin(t * 2) }), { x: 140, y: 90, s: 0.42 }) + wtext(0, 204, 'くっつく かたち → ただよう かたち', { size: 26 }), { o: sw }), { x: PX, y: PY, o: p4 }); }
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) b += g(card(W, H, { fill: '#f6e7c4' }) + `<path d="M -280 -260 L 280 -260 L 280 -120 Q 140 -80 0 -110 Q -140 -140 -280 -100 Z" fill="${JF.seaLt}"/>` + g(jelly(0, { p: 1 }), { x: -20, y: 60, s: 0.6, r: 12 }) + g(cross(170, -10, 0.7), {}) + ctext(0, 200, 'さわらない。みるだけ', { size: 42, w: 900, fill: C.red }), { x: PX, y: PY, o: p5 });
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
    const pg = 'くわしくは サイトの「クラゲの あかちゃんは どんな かたち？」へ ／ 出典は 概要欄に';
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
