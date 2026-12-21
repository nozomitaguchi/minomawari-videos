// みのまわり図鑑 動画「お風呂で歌うと、どうして声がよく響くの？」
// 出どころ：everyday-trivia trivia/voice-bath-reverb.md（メモ：ideas/notes/bath-echo.md）
// 色の約束：こえ＝オレンジ、はねかえった こえ＝あお、すわれる ぶん＝みどり、かたい かべ＝はいいろの タイル、ふとん＝もも色、カーテン＝うす黄、ざぶとん＝むらさき。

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
const VB = { voice: '#f28c28', voiceD: '#d06c10', back: '#2f7de1', absorb: '#3fae6a', tile: '#e3ebee', grout: '#b7c5cb', floor: '#c7d5db', futon: '#f4b8c4', futonD: '#e58fa2', curtain: '#f6e6a8', curtainD: '#dcc468', cushion: '#9a7fd0', cushionD: '#7a5fb4', wood: '#c9a074', woodD: '#a67c52', wallS: '#f3e6cf' };
const tilePat = (id, sz, fill) => `<pattern id="${id}" width="${sz}" height="${sz}" patternUnits="userSpaceOnUse"><rect width="${sz}" height="${sz}" fill="${fill}"/><path d="M ${sz} 0 L 0 0 L 0 ${sz}" fill="none" stroke="${VB.grout}" stroke-width="4"/></pattern>`;
// おふろ（お湯は ためて いない）。x, y は 左上、w, h は 大きさ
function bathRoom(id, x, y, w, h, { tub = true } = {}) {
  const fy = y + h * 0.8;
  let o = tilePat(id + 'w', Math.round(w / 12), VB.tile) + tilePat(id + 'f', Math.round(w / 9), VB.floor);
  o += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#${id})">`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}w)"/><rect x="${x}" y="${f1(fy)}" width="${w}" height="${f1(h * 0.2)}" fill="url(#${id}f)"/><line x1="${x}" y1="${f1(fy)}" x2="${x + w}" y2="${f1(fy)}" stroke="#9fb0b8" stroke-width="5"/>`;
  if (tub) {
    const tw2 = w * 0.36, th = h * 0.26, tx = x + w - tw2 - w * 0.04, ty = fy - th + h * 0.04;
    o += `<rect x="${f1(tx)}" y="${f1(ty)}" width="${f1(tw2)}" height="${f1(th)}" rx="${f1(th * 0.28)}" fill="#fff" stroke="#aebcc3" stroke-width="5"/><rect x="${f1(tx - 10)}" y="${f1(ty - 8)}" width="${f1(tw2 + 20)}" height="${f1(th * 0.16)}" rx="${f1(th * 0.08)}" fill="#f4f8f9" stroke="#aebcc3" stroke-width="5"/>`;
    // シャワー
    const sx = x + w * 0.9;
    o += `<path d="M ${f1(sx)} ${f1(ty - 8)} L ${f1(sx)} ${f1(y + h * 0.2)} Q ${f1(sx)} ${f1(y + h * 0.13)} ${f1(sx - w * 0.05)} ${f1(y + h * 0.13)}" fill="none" stroke="#9aa6ae" stroke-width="${f1(w * 0.008 + 3)}" stroke-linecap="round"/><ellipse cx="${f1(sx - w * 0.065)}" cy="${f1(y + h * 0.14)}" rx="${f1(w * 0.028)}" ry="${f1(w * 0.016)}" fill="#8e9aa2"/>`;
  }
  return o + `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="none" stroke="#8fa0a8" stroke-width="8"/>`;
}
// ふとんと カーテンの ある へや
function futonRoom(id, x, y, w, h) {
  const fy = y + h * 0.8;
  let o = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#${id})">`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${VB.wallS}"/><rect x="${x}" y="${f1(fy)}" width="${w}" height="${f1(h * 0.2)}" fill="#d9b98c"/><line x1="${x}" y1="${f1(fy)}" x2="${x + w}" y2="${f1(fy)}" stroke="${VB.woodD}" stroke-width="5"/>`;
  // まどと カーテン
  const wx = x + w * 0.6, wy = y + h * 0.1, ww = w * 0.32, wh = h * 0.42;
  o += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="#cfe8f6" stroke="#fff" stroke-width="8"/>`;
  [0, 1].forEach(sd => {
    const cx0 = sd ? wx + ww * 0.62 : wx - ww * 0.08, cw = ww * 0.46;
    o += `<rect x="${f1(cx0)}" y="${f1(wy - 14)}" width="${f1(cw)}" height="${f1(wh + 40)}" rx="10" fill="${VB.curtain}"/>`;
    for (let i = 1; i < 4; i++) o += `<line x1="${f1(cx0 + cw * i / 4)}" y1="${f1(wy - 6)}" x2="${f1(cx0 + cw * i / 4)}" y2="${f1(wy + wh + 20)}" stroke="${VB.curtainD}" stroke-width="5"/>`;
  });
  o += `<line x1="${f1(wx - ww * 0.14)}" y1="${f1(wy - 16)}" x2="${f1(wx + ww * 1.14)}" y2="${f1(wy - 16)}" stroke="${VB.woodD}" stroke-width="9" stroke-linecap="round"/>`;
  // じゅうたん と ふとん
  o += `<ellipse cx="${f1(x + w * 0.4)}" cy="${f1(fy + h * 0.1)}" rx="${f1(w * 0.3)}" ry="${f1(h * 0.06)}" fill="#a9cf9a"/>`;
  const bx = x + w * 0.58, bw = w * 0.38, bh = h * 0.075;
  for (let i = 0; i < 3; i++) o += `<rect x="${f1(bx + i * 6)}" y="${f1(fy - (i + 1) * bh + h * 0.03)}" width="${f1(bw - i * 12)}" height="${f1(bh)}" rx="${f1(bh * 0.45)}" fill="${i % 2 ? '#fbe3e8' : VB.futon}" stroke="${VB.futonD}" stroke-width="4"/>`;
  return o + `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="none" stroke="${VB.woodD}" stroke-width="8"/>`;
}
// ひろがる おとの わ（a0〜a1 は 度。0 が みぎ）
function rings(cx, cy, t, { col = VB.voice, n = 4, period = 1.6, maxR = 300, w = 9, a0 = 0, a1 = 360, o = 1, minR = 30 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const f = mod(t / period + i / n, 1), r = minR + (maxR - minR) * f, op = (1 - f) * o;
    if (op <= 0.02) continue;
    if (a1 - a0 >= 360) s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${f1(op)}"/>`;
    else {
      const A0 = a0 * Math.PI / 180, A1 = a1 * Math.PI / 180;
      s += `<path d="M ${f1(cx + r * Math.cos(A0))} ${f1(cy + r * Math.sin(A0))} A ${f1(r)} ${f1(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(cx + r * Math.cos(A1))} ${f1(cy + r * Math.sin(A1))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${f1(op)}"/>`;
    }
  }
  return s;
}
// おとの のこりかた（ぼうグラフ）。decay が 大きいほど すぐ きえる。k は すすみぐあい 0→1
function envelope(x, y, w, h, decay, k, col = VB.voice, col2 = VB.back) {
  const n = Math.floor(w / 16); let s = `<rect x="${x - 14}" y="${y - h / 2 - 14}" width="${w + 28}" height="${h + 28}" rx="18" fill="#fff" opacity="0.92"/>`;
  for (let i = 0; i < n; i++) {
    if (i / n > k) break;
    const a = Math.exp(-i / n * decay) * (0.82 + 0.18 * Math.sin(i * 2.7)), bh = Math.max(3, h * a);
    if (a < 0.03) { s += `<circle cx="${x + i * 16 + 6}" cy="${y}" r="2.5" fill="${C.line}"/>`; continue; }
    s += `<rect x="${x + i * 16}" y="${f1(y - bh / 2)}" width="11" height="${f1(bh)}" rx="5" fill="${i < 3 ? col : mix(col, col2, clamp(i / 8))}"/>`;
  }
  return s;
}
const note = (x, y, s = 1, col = VB.voiceD) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><ellipse cx="0" cy="0" rx="15" ry="11" fill="${col}" transform="rotate(-20)"/><path d="M 13 -3 L 13 -58 Q 30 -52 36 -34" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/></g>`;
// ひかりの みち：P から Q へ のびる せん（k 0→1）。おわりに やじるし
const ray = (P, Q, k, col, w = 12) => k <= 0 ? '' : (k < 1 ? `<line x1="${P[0]}" y1="${P[1]}" x2="${f1(lerp(P[0], Q[0], k))}" y2="${f1(lerp(P[1], Q[1], k))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` : arrow2(P[0], P[1], Q[0], Q[1], col, w));
const OPTS = [['①', 'おゆの ゆげが、こえを はこぶ'], ['②', 'おふろの くうきが、あたたかい'], ['③', 'はねかえった こえが、もとの こえと まざる']];

// 1. つかみ：おふろだと ワーンと のびる。ふとんの へやでは ひびかない
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = paperBg();
    const second = prog(t, c1 - 0.2, 0.4);
    out += g(bathRoom('hkb', 60, 160, 870, 650), { o: 1 - second * 0.45 }) + g(futonRoom('hkf', 990, 160, 870, 650), { o: 0.55 + second * 0.45 });
    out += pop(badge('おふろ', { fill: C.blueUi, size: 44 }), t, 0.3, 200, 160) + pop(badge('ふとんの へや', { fill: VB.woodD, size: 44 }), t, 0.5, 1200, 160);
    // おふろで うたう
    const s1 = win(t, c0 + 0.2, c1 - 0.1, 0.3);
    if (s1 > 0) {
      out += g(`<g clip-path="url(#hkb)">` + rings(300, 600, t, { maxR: 600, a0: -70, a1: 50, n: 5 }) + rings(926, 420, t + 0.5, { col: VB.back, maxR: 420, a0: 120, a1: 230, n: 3 }) + `</g>`, { o: s1 });
      out += g(note(250, 380, 1) + note(380, 330 + Math.sin(t * 3) * 8, 0.8), { o: s1 });
    }
    const e1 = prog(t, c0 + 0.6, 3.6);
    if (e1 > 0) out += envelope(330, 290, 520, 90, 1.6, e1) + pop(badge('ワ〜〜〜ン', { fill: VB.voice, size: 40 }), t, c0 + 1.0, 500, 400, { end: c1 - 0.2 }) + lab(700, 385, 'ながく のびる', prog(t, c1 - 0.1, 0.3), { size: 40, col: C.blueUi });
    out += kidShow('S', t, 230, 790, { s: 0.45, start: 0.3, n: 0, end: c1 - 0.2, mouth: 'open', bubble: false });
    // ふとんの へやで うたう
    const s2 = win(t, c1 + 0.2, cueE(1) + 0.2, 0.3);
    if (s2 > 0) out += g(`<g clip-path="url(#hkf)">` + rings(1230, 600, t, { maxR: 240, a0: -70, a1: 50, n: 3 }) + `</g>` + note(1180, 400, 1), { o: s2 });
    const e2 = prog(t, c1 + 0.6, 3.0);
    if (e2 > 0) out += envelope(1300, 290, 520, 90, 9, e2) + lab(1680, 385, 'すぐ きえる', prog(t, c1 + 2.4, 0.3) * (1 - win(t, cue(2) - 0.3, cueE(2) + 0.3, 0.2)), { size: 40, col: VB.woodD });
    out += kidShow('S', t, 1160, 790, { s: 0.45, start: c1, n: 1, look: [-6, -2] });
    out += pop(bigQ(190), t, c3 + 0.5, 960, 600);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">お風呂</tspan>で 歌うと、どうして</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">声が よく <tspan fill="${VB.voiceD}">響く</tspan>の？</text>`, { x: 960, y: 490, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(rings(0, 0, t, { maxR: 150, n: 3, minR: 20 }) + note(-14, 20, 1.2), t, tt0 + 1.6, 960, 720);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして おふろだと よく ひびく？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const ab = bathRoom('gsb', -130, -130, 260, 260) + rings(-60, 20, t, { maxR: 150, n: 3, a0: -60, a1: 60, w: 7, minR: 14 }) + note(-70, 30, 0.8);
    out += pop(ab, t, cue(0) + 0.6, 1690, 330);
    out += kidShow('B', t, 1770, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 700, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. こえは くうきの ふるえ。かべ・ゆか・てんじょうで はねかえる
SCENES.push({
  id: 'bounce',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), M = [626, 586];
    let out = paperBg() + bathRoom('bnb', 240, 150, 1440, 680);
    out += g(`<g clip-path="url(#bnb)">` + rings(M[0], M[1], t, { maxR: 620, n: 5, period: 2.2 }) + `</g>`, { o: win(t, c0 + 0.2, c1 + 0.4, 0.4) });
    out += lab(1180, 250, 'こえ ＝ くうきの ふるえ', win(t, c0 + 0.6, c1 - 0.1, 0.3), { size: 50, col: VB.voiceD });
    // はねかえる
    const R = [[[1672, 380], 'かべ', [1470, 300]], [[1000, 158], 'てんじょう', [1180, 250]], [[960, 730], 'ゆか', [1130, 640]], [[248, 330], 'かべ', [420, 240]]];
    R.forEach(([W, name, L], i) => {
      const st = c1 + 0.3 + i * 0.9, k1 = prog(t, st, 0.6), k2 = prog(t, st + 0.6, 0.7);
      if (k1 <= 0) return;
      const E = [M[0] + (W[0] - M[0]) * 0.12 + (i % 2 ? 26 : -26), M[1] + (W[1] - M[1]) * 0.12 + 30];
      out += (k2 < 1 ? `<line x1="${M[0]}" y1="${M[1]}" x2="${f1(lerp(M[0], W[0], k1))}" y2="${f1(lerp(M[1], W[1], k1))}" stroke="${VB.voice}" stroke-width="12" stroke-linecap="round" opacity="${f1(1 - k2 * 0.6)}"/>` : `<line x1="${M[0]}" y1="${M[1]}" x2="${W[0]}" y2="${W[1]}" stroke="${VB.voice}" stroke-width="12" stroke-linecap="round" opacity="0.4"/>`);
      out += ray(W, E, k2, VB.back, 12);
      const fl = win(t, st + 0.5, st + 1.0, 0.2);
      if (fl > 0) out += `<circle cx="${W[0]}" cy="${W[1]}" r="${f1(20 + 40 * prog(t, st + 0.5, 0.5))}" fill="none" stroke="${VB.back}" stroke-width="8" opacity="${f1(fl)}"/>`;
      out += lab(L[0], L[1], name, prog(t, st + 0.5, 0.3), { size: 40, col: C.blueUi });
    });
    out += pop(badge('はねかえって もどって くる', { fill: VB.back, size: 46, pad: 38 }), t, cueF(1, 0.7), 1240, 450);
    out += kidShow('S', t, 600, 790, { s: 0.6, start: 0.2, n: 0, mouth: 'open', bubble: false });
    return out + topBadge();
  },
});

// 4. かたい めんは ほとんど すわない。ぬのは すう
const concreteIcon = () => `<rect x="-60" y="-50" width="120" height="100" rx="8" fill="#aab2b8" stroke="#7f8a92" stroke-width="5"/>` + [[-30, -20], [20, -28], [-8, 16], [34, 22], [-40, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#8a949b"/>`).join('');
const curtainIcon = () => `<rect x="-60" y="-56" width="120" height="112" rx="10" fill="#8f3d5a"/>` + [-36, -12, 12, 36].map(x => `<line x1="${x}" y1="-50" x2="${x}" y2="52" stroke="#6f2a44" stroke-width="6"/>`).join('') + `<line x1="-70" y1="-58" x2="70" y2="-58" stroke="${VB.woodD}" stroke-width="9" stroke-linecap="round"/>`;
SCENES.push({
  id: 'hard',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const aO = 1 - prog(t, c1 - 0.4, 0.4);
    if (aO > 0) {
      let a = bathRoom('hdb', 240, 150, 1440, 680);
      a += tag(700, 330, 520, 260, 'かべ', prog(t, c0 + 0.5, 0.3), { size: 46, col: C.blueUi });
      a += tag(1000, 160, 1000, 250, 'てんじょう', prog(t, c0 + 0.9, 0.3), { size: 46, col: C.blueUi });
      a += tag(620, 760, 460, 640, 'ゆか', prog(t, c0 + 1.3, 0.3), { size: 46, col: C.blueUi });
      a += tag(1380, 620, 1440, 400, 'よくそう', prog(t, c0 + 1.7, 0.3), { size: 46, col: C.blueUi });
      a += pop(badge('かたい めんで いっぱい', { fill: C.blueUi, size: 52, pad: 40 }), t, cueF(0, 0.6), 800, 440);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      const X0 = 720, W = 900, row = (y, icon, name, absorb, tb, tn, sub) => {
        let r = g(icon, { x: 200, y }) + text(290, y - (sub ? 18 : 0), name, { size: 42, w: 900, anchor: 'start' }) + (sub ? text(290, y + 30, sub, { size: 30, w: 700, anchor: 'start', fill: C.muted }) : '');
        const k = eo(prog(t, tb, 1.2));
        if (k > 0) {
          const gw = W * absorb / 100 * k, bw = (W - W * absorb / 100) * k;
          r += `<rect x="${X0}" y="${y - 40}" width="${W}" height="80" rx="16" fill="#eee7d8"/>`;
          r += `<rect x="${X0}" y="${y - 40}" width="${f1(Math.max(gw, 6))}" height="80" rx="${absorb < 5 ? 3 : 16}" fill="${VB.absorb}"/><rect x="${f1(X0 + W * absorb / 100)}" y="${y - 40}" width="${f1(bw)}" height="80" rx="16" fill="${VB.back}"/>`;
          const no = prog(t, tn, 0.3);
          if (absorb < 5) r += tag(X0 + 9, y - 44, X0 + 70, y - 96, 'すう ' + absorb, no, { size: 38, col: '#2c8c50' });
          else r += g(ctext(X0 + W * absorb / 200, y + 2, 'すう ' + absorb, { size: 40, w: 900, fill: '#fff' }), { o: no });
          r += g(ctext(X0 + W * absorb / 100 + (W - W * absorb / 100) / 2, y + 2, 'はねかえす ' + (100 - absorb), { size: 40, w: 900, fill: '#fff' }), { o: no });
        }
        return r;
      };
      let b = lab(960, 165, '100の おとが あたると…', prog(t, c1 + 0.2, 0.3), { size: 50, col: C.ink });
      b += g(row(350, concreteIcon(), 'コンクリート', 2, c2 + 0.2, c2 + 1.2, 'かたい'), { o: prog(t, c1 + 0.4, 0.4) });
      b += g(row(480, curtainIcon(), 'ビロードの', 50, cueF(3, 0.4), cueF(3, 0.4) + 1.0, null) + text(290, 526, 'カーテン', { size: 42, w: 900, anchor: 'start' }), { o: prog(t, c3 - 0.1, 0.4) });
      b += lab(520, 680, 'ぬのは おとを すう', prog(t, c3 + 0.4, 0.3), { size: 44, col: '#2c8c50' });
      out += g(b, { o: bO });
      out += kidShow('B', t, 1760, 846, { s: 0.4, start: cueE(3) - 0.6, n: 0 });
    }
    return out + topBadge();
  },
});

// 5. 0.1びょうより はやく もどると、もとの こえと まざって ながく のびる（ざんきょう）
const brainIcon = (s = 1) => `<g transform="scale(${s})"><path d="M -70 10 Q -92 -30 -56 -52 Q -40 -84 0 -72 Q 44 -88 62 -50 Q 96 -30 74 12 Q 80 50 36 54 Q 0 74 -34 54 Q -74 52 -70 10 Z" fill="#f6b6c4" stroke="#d9869a" stroke-width="6" stroke-linejoin="round"/><path d="M 0 -70 Q -10 -30 4 0 Q 12 30 0 62 M -50 -20 Q -30 -30 -22 -8 M 30 -40 Q 46 -24 34 -4 M -44 24 Q -26 18 -18 34 M 28 22 Q 44 18 50 34" fill="none" stroke="#d9869a" stroke-width="5" stroke-linecap="round"/></g>`;
SCENES.push({
  id: 'mix',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), M = [238, 584];
    let out = paperBg() + bathRoom('mxb', 70, 190, 560, 600, { tub: false });
    out += `<g clip-path="url(#mxb)">` + rings(M[0], M[1], t, { maxR: 360, n: 3, a0: -60, a1: 60, w: 8 }) + rings(628, 480, t + 0.6, { col: VB.back, maxR: 320, n: 3, a0: 130, a1: 230, w: 8 }) + `</g>`;
    out += kidShow('S', t, 210, 760, { s: 0.52, start: 0.2, n: 0, mouth: 'open', bubble: false });
    out += pop(bigQ(150), t, c0 + 0.6, 1240, 460, { end: c1 - 0.1 });
    out += lab(1240, 640, 'はねかえった こえは どう きこえる？', win(t, c0 + 0.9, c1 - 0.1, 0.3), { size: 44, col: C.redUi });
    // じかんの ものさし
    const aO = win(t, c1 - 0.1, c4 - 0.2, 0.4), X0 = 800, X1 = 1500, AY = 690;
    if (aO > 0) {
      let a = pop(brainIcon(1.0), t, c1 + 0.1, 800, 280) + lab(1300, 280, 'おとを 0.1びょうくらい おぼえて いる', prog(t, c1 + 0.6, 0.3), { size: 40, col: '#c2607a' });
      const bk = eo(prog(t, cueF(1, 0.45), 0.8));
      a += `<rect x="${X0}" y="400" width="${f1((X1 - X0) * bk)}" height="250" rx="18" fill="#fde7ec"/>`;
      a += g(`<line x1="${X0 - 40}" y1="${AY}" x2="1800" y2="${AY}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M 1780 ${AY - 14} L 1800 ${AY} L 1780 ${AY + 14}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<line x1="${X0}" y1="${AY - 16}" x2="${X0}" y2="${AY + 16}" stroke="${C.ink}" stroke-width="6"/><line x1="${X1}" y1="${AY - 16}" x2="${X1}" y2="${AY + 16}" stroke="${C.ink}" stroke-width="6"/>` +
        ctext(X0, AY + 50, '0', { size: 40, w: 900 }) + ctext(X1, AY + 50, '0.1びょう', { size: 40, w: 900 }) + ctext(1740, AY + 50, 'じかん', { size: 34, w: 700, fill: C.muted }), { o: prog(t, c1 + 0.4, 0.4) });
      // もとの こえ と はねかえった こえ
      const mg = eio(prog(t, cueF(2, 0.5), 1.0)), ok = prog(t, c2 + 0.2, 0.4), bkk = eo(prog(t, c2 + 1.2, 1.0));
      if (ok > 0) {
        const y1 = lerp(450, 525, mg), y2 = lerp(570, 525, mg);
        a += g(`<rect x="${X0}" y="${f1(y1 - 34)}" width="260" height="68" rx="16" fill="${VB.voice}"/>` + g(ctext(X0 + 130, y1 + 2, 'もとの こえ', { size: 36, w: 900, fill: '#fff' }), { o: 1 - mg }), { o: ok });
        if (bkk > 0) a += g(`<rect x="${f1(lerp(1700, X0 + 250, bkk))}" y="${f1(y2 - 34)}" width="330" height="68" rx="16" fill="${VB.back}"/>` + g(ctext(lerp(1700, X0 + 250, bkk) + 165, y2 + 2, 'はねかえった こえ', { size: 34, w: 900, fill: '#fff' }), { o: 1 - mg }), { o: Math.min(1, bkk * 3) });
        a += lab(1160, 440, 'ながく のびた 1つの おと', prog(t, cueF(2, 0.5) + 0.9, 0.3), { size: 42, col: C.ink });
      }
      a += pop(badge('ざんきょう', { fill: VB.back, size: 64, pad: 50 }), t, c3 + 0.2, 1670, 500);
      out += g(a, { o: aO });
    }
    // きょり：17メートルより ちかければ まにあう
    const bO = prog(t, c4 - 0.1, 0.4);
    if (bO > 0) {
      const KX = 780, FX = 1760, NY = 430;
      let b = `<line x1="${KX}" y1="${NY + 150}" x2="${FX}" y2="${NY + 150}" stroke="${C.ink}" stroke-width="6"/><line x1="${KX}" y1="${NY + 130}" x2="${KX}" y2="${NY + 170}" stroke="${C.ink}" stroke-width="6"/><line x1="${FX}" y1="${NY + 130}" x2="${FX}" y2="${NY + 170}" stroke="${C.ink}" stroke-width="6"/>`;
      b += ctext((KX + FX) / 2, NY + 200, '17メートル', { size: 48, w: 900 });
      b += `<line x1="${FX}" y1="${NY - 190}" x2="${FX}" y2="${NY + 110}" stroke="${C.muted}" stroke-width="8" stroke-dasharray="18 14"/>`;
      b += `<circle cx="${KX}" cy="${NY - 20}" r="40" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><circle cx="${KX - 12}" cy="${NY - 26}" r="5" fill="${CH.line}"/><circle cx="${KX + 14}" cy="${NY - 26}" r="5" fill="${CH.line}"/><ellipse cx="${KX + 2}" cy="${NY - 4}" rx="8" ry="9" fill="#8e3b33"/>`;
      const wk = prog(t, cueF(4, 0.5), 0.4);
      b += g(tilePat('mxt', 40, VB.tile) + `<rect x="${KX + 150}" y="${NY - 150}" width="60" height="250" fill="url(#mxt)" stroke="#8fa0a8" stroke-width="5"/>` + lab(KX + 400, NY - 70, 'おふろの かべ', 1, { size: 40, col: C.blueUi }), { o: wk });
      if (wk > 0) { const f = mod((t - cueF(4, 0.5)) * 1.6, 1); b += f < 0.5 ? `<circle cx="${f1(lerp(KX + 50, KX + 140, f * 2))}" cy="${NY - 20}" r="12" fill="${VB.voice}"/>` : `<circle cx="${f1(lerp(KX + 140, KX + 50, f * 2 - 1))}" cy="${NY - 20}" r="12" fill="${VB.back}"/>`; }
      b += lab(1280, 250, 'これより ちかければ 0.1びょう かからない', prog(t, c4 + 0.6, 0.3), { size: 40, col: C.ink });
      b += pop(badge('おふろは ずっと ちかい', { fill: C.accent, size: 46, pad: 38 }), t, cueF(4, 0.5) + 0.6, 1360, 750);
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 6. くらべる：とおい やまだと こだま
SCENES.push({
  id: 'echo',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<linearGradient id="ecs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcdf0"/><stop offset="1" stop-color="#e3f4fb"/></linearGradient><rect width="1920" height="1080" fill="url(#ecs)"/>`;
    out += cloud(700, 200, 0.8) + cloud(1150, 300, 0.55, '#fff', 0.8);
    out += `<path d="M 1180 860 L 1500 270 Q 1540 220 1580 270 L 1920 760 L 1920 860 Z" fill="#6f9a78"/><path d="M 1500 270 Q 1540 220 1580 270 L 1640 380 L 1570 350 L 1530 400 L 1480 340 L 1440 380 Z" fill="#f4f8f8"/><path d="M 1540 232 L 1300 860 L 1180 860 L 1500 270 Q 1520 240 1540 232 Z" fill="#5c8767"/>`;
    out += `<path d="M 0 720 Q 220 620 460 700 Q 620 760 760 860 L 0 860 Z" fill="#7cc26c"/><rect x="0" y="850" width="1920" height="230" fill="#8fcf7f"/>`;
    out += kidShow('B', t, 300, 690, { s: 0.5, start: 0.2, n: 0, mouth: 'open', look: [8, -4], bubble: false });
    // ヤッホー が いって、おくれて かえって くる
    const yell = (st, y) => {
      const k1 = prog(t, st, 1.6), k2 = prog(t, st + 2.0, 1.6); let s = '';
      if (k1 > 0 && k1 < 1) s += g(text(0, 0, 'ヤッホー', { size: 70, w: 900, fill: VB.voiceD, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"' }), { x: lerp(520, 1330, k1), y, o: Math.min(1, k1 * 6, (1 - k1) * 6) });
      if (k2 > 0 && k2 < 1) s += g(text(0, 0, 'ヤッホー', { size: 56, w: 900, fill: VB.back, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"' }), { x: lerp(1330, 520, k2), y: y + 90, o: Math.min(1, k2 * 6, (1 - k2) * 6) });
      return s;
    };
    out += yell(c0 + 0.5, 400) + yell(c1 + 0.3, 400) + (cueE(1) - c1 > 7.6 ? yell(c1 + 4.0, 400) : '');
    out += lab(900, 250, 'すこし おくれて かえって くる', win(t, c0 + 2.6, c1 - 0.1, 0.3), { size: 44, col: VB.back });
    out += `<g opacity="${f1(prog(t, c1 + 0.3, 0.4))}"><line x1="380" y1="770" x2="1380" y2="770" stroke="${C.ink}" stroke-width="6"/><line x1="380" y1="752" x2="380" y2="788" stroke="${C.ink}" stroke-width="6"/><line x1="1380" y1="752" x2="1380" y2="788" stroke="${C.ink}" stroke-width="6"/></g>`;
    out += lab(880, 770, '17メートルより とおい', prog(t, c1 + 0.5, 0.3), { size: 42, col: C.ink });
    out += lab(900, 250, '0.1びょうより ながく かかる → べつの おと', prog(t, cueF(1, 0.35), 0.3), { size: 42, col: C.redUi });
    out += pop(badge('こだま', { fill: VB.back, size: 68, pad: 54 }), t, cueF(1, 0.8), 900, 600);
    out += kidShow('K', t, 1500, 850, { s: 0.6, start: cueE(1) - 1.0, n: 1 });
    return out + topBadge();
  },
});

// 7. あたらしい こえと きえかけた こえが かさなる
SCENES.push({
  id: 'overlap',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), M = [238, 584];
    let out = paperBg() + bathRoom('ovb', 70, 190, 560, 600, { tub: false });
    out += `<g clip-path="url(#ovb)">` + rings(M[0], M[1], t, { maxR: 360, n: 3, a0: -60, a1: 60, w: 8 }) + rings(628, 480, t + 0.6, { col: VB.back, maxR: 320, n: 3, a0: 130, a1: 230, w: 8 }) + `</g>`;
    out += note(330, 330 + Math.sin(t * 3) * 8, 0.9) + note(430, 280 + Math.cos(t * 3) * 8, 0.7);
    out += kidShow('S', t, 210, 760, { s: 0.52, start: 0.2, n: 0, mouth: 'open', bubble: false });
    const X0 = 760, DX = 230, Y1 = 330, Y2 = 500, Y3 = 690;
    out += g(text(X0, Y1 - 70, 'あたらしい こえ', { size: 38, w: 900, fill: VB.voiceD, anchor: 'start' }), { o: prog(t, c0 + 0.3, 0.3) });
    out += g(text(X0, Y2 - 70, 'はねかえった こえ（だんだん きえる）', { size: 38, w: 900, fill: VB.back, anchor: 'start' }), { o: prog(t, c0 + 1.4, 0.3) });
    for (let i = 0; i < 4; i++) {
      const st = c0 + 0.5 + i * 1.2, x = X0 + i * DX;
      out += pop(`<rect x="0" y="-36" width="170" height="72" rx="16" fill="${VB.voice}"/>` + note(76, 16, 0.6, '#fff'), t, st, x, Y1);
      const tk = eo(prog(t, st + 0.5, 1.0));
      if (tk > 0) out += `<path d="M ${x + 60} ${Y2 - 36} L ${f1(x + 60 + 330 * tk)} ${f1(Y2 - 36 + 34 * tk)} L ${f1(x + 60 + 330 * tk)} ${f1(Y2 + 36 - 34 * tk)} L ${x + 60} ${Y2 + 36} Z" fill="${VB.back}" opacity="0.6"/>`;
    }
    // かさなって きこえる
    const mk = eo(prog(t, cueF(0, 0.6), 2.0));
    if (mk > 0) {
      out += g(text(X0, Y3 - 76, 'かさなって きこえる', { size: 38, w: 900, fill: C.ink, anchor: 'start' }), { o: prog(t, cueF(0, 0.6), 0.3) });
      out += `<linearGradient id="ovg" x1="0" x2="1"><stop offset="0" stop-color="${VB.voice}"/><stop offset="0.5" stop-color="#8a86c8"/><stop offset="1" stop-color="${VB.back}"/></linearGradient>`;
      let d = `M ${X0} ${Y3 + 40}`;
      const WW = 1000 * mk;
      for (let x = 0; x <= WW; x += 10) d += ` L ${X0 + x} ${f1(Y3 - 30 - 10 * Math.sin(x / DX * Math.PI * 2 - Math.PI / 2 + t * 2) * (x < 920 ? 1 : (1000 - x) / 80))}`;
      out += `<path d="${d} L ${f1(X0 + WW)} ${Y3 + 40} Z" fill="url(#ovg)"/>`;
    }
    out += pop(badge('みみに ここちよい', { fill: C.accent, size: 52, pad: 42 }), t, cueF(1, 0.55), 1400, 798);
    return out + topBadge();
  },
});

// 8. ひびきすぎると こまる：セービンの ざぶとん
SCENES.push({
  id: 'sabine', 
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const nk = eio(prog(t, c2 - 0.3, 1.0));   // よるに なる
    let out = `<rect width="1920" height="1080" fill="${mix('#fffaf0', '#2a3350', nk)}"/>`;
    // こうぎしつ
    const RX = 180, RY = 170, RW = 1280, RH = 650;
    out += `<clipPath id="sbc"><rect x="${RX}" y="${RY}" width="${RW}" height="${RH}" rx="26"/></clipPath><g clip-path="url(#sbc)"><rect x="${RX}" y="${RY}" width="${RW}" height="${RH}" fill="${mix('#efe3cb', '#b9b0a0', nk)}"/><rect x="${RX}" y="${RY + RH * 0.8}" width="${RW}" height="${RH * 0.2}" fill="${mix('#b98c5c', '#806448', nk)}"/>`;
    // まど（そとの あかるさ）
    [0, 1].forEach(i => { const wx = RX + 760 + i * 250; out += `<rect x="${wx}" y="${RY + 60}" width="170" height="230" rx="85" fill="${mix('#cfe8f6', '#1c2440', nk)}" stroke="#fff" stroke-width="8"/>` + (i === 1 ? `<circle cx="${wx + 100}" cy="${RY + 130}" r="26" fill="#fff3b8" opacity="${f1(nk)}"/>` : ''); });
    // こくばん と きょうたく
    out += `<rect x="${RX + 70}" y="${RY + 90}" width="420" height="230" rx="10" fill="#3f6f5c" stroke="${VB.woodD}" stroke-width="10"/><rect x="${RX + 200}" y="${RY + RH * 0.8 - 170}" width="150" height="170" rx="8" fill="${VB.wood}" stroke="${VB.woodD}" stroke-width="6"/>`;
    // せき（3だん × 5）と ざぶとん
    const seats = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) seats.push([RX + 620 + i * 128 - r * 18, RY + 330 + r * 84]);
    const nC = clamp(Math.floor((t - c2 - 1.0) / ((Math.max(cueF(3, 0.5), c2 + 3) - c2 - 1.0) / 15)), 0, 15);
    seats.forEach(([x, y], i) => {
      out += `<rect x="${x}" y="${y}" width="112" height="22" rx="8" fill="${VB.woodD}"/><rect x="${x + 8}" y="${y + 22}" width="10" height="36" fill="${VB.woodD}"/><rect x="${x + 94}" y="${y + 22}" width="10" height="36" fill="${VB.woodD}"/>`;
      if (i < nC) out += `<rect x="${x + 6}" y="${y - 22}" width="100" height="26" rx="12" fill="${VB.cushion}" stroke="${VB.cushionD}" stroke-width="4"/>`;
    });
    out += `</g><rect x="${RX}" y="${RY}" width="${RW}" height="${RH}" rx="26" fill="none" stroke="${VB.woodD}" stroke-width="8"/>`;
    // ひびく おと
    const sec = lerp(5.62, 2.03, nC / 15), loud = 1 - (nC / 15) * 0.7;
    const so = prog(t, c0 + 0.3, 0.5);
    out += g(`<g clip-path="url(#sbc)">` + rings(RX + 275, RY + 330, t, { maxR: 1100 * loud + 150, n: Math.round(3 + 4 * loud), period: 3, w: 9 }) + rings(RX + RW, RY + 300, t + 0.7, { col: VB.back, maxR: 900 * loud + 100, n: Math.round(2 + 4 * loud), period: 3, w: 9 }) + rings(RX + 600, RY + RH, t + 1.3, { col: VB.back, maxR: 700 * loud + 100, n: Math.round(2 + 3 * loud), period: 3, w: 9 }) + `</g>`, { o: so * (0.25 + 0.4 * loud) });
    // みぎ：ひびきの ながさ
    const PX = 1690;
    let p = g(card(380, 420), { x: PX, y: 470 });
    p += ctext(PX, 310, 'ひびきの ながさ', { size: 36, w: 900, fill: C.muted });
    p += `<circle cx="${PX}" cy="420" r="52" fill="#fff" stroke="${C.ink}" stroke-width="8"/><rect x="${PX - 10}" y="352" width="20" height="18" rx="4" fill="${C.ink}"/><line x1="${PX}" y1="420" x2="${f1(PX + 36 * Math.sin(t * 2))}" y2="${f1(420 - 36 * Math.cos(t * 2))}" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/>`;
    // すうじは もとの きじに ある 2つ（からっぽ 5.62びょう・ぜんぶの せき 2.03びょう）だけ。とちゅうは ぼうの ながさで みせる
    const mid = nC > 0 && nC < 15;
    if (mid) p += `<rect x="${PX - 150}" y="524" width="300" height="40" rx="20" fill="#eee7d8"/><rect x="${PX - 150}" y="524" width="${f1(300 * sec / 5.62)}" height="40" rx="20" fill="${VB.cushion}"/>` + ctext(PX, 620, 'みじかく なる…', { size: 36, w: 900, fill: VB.cushionD });
    else p += `<text x="${PX}" y="548" font-size="78" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${nC > 0 ? VB.cushionD : C.red}">${nC > 0 ? '2.03' : '5.62'}</text>` + ctext(PX, 620, 'びょう', { size: 40, w: 900 });
    out += g(p, { o: prog(t, c1 + 0.4, 0.4) });
    out += pop(badge('ひびきすぎると こまる', { fill: C.redUi, size: 50, pad: 40 }), t, c0 + 0.6, 820, 250, { end: c1 - 0.1 });
    out += pop(badge('1895ねん アメリカの だいがく', { fill: C.ochre, size: 42 }), t, c1 + 0.2, 640, 215, { end: c2 - 0.2 });
    out += lab(820, 772, 'はなしが ききとれない…', win(t, cueF(1, 0.55), c2 - 0.2, 0.3), { size: 46, col: C.redUi });
    out += lab(1690, 740, 'からっぽの とき', win(t, c1 + 0.8, c2 + 0.9, 0.3), { size: 36, col: C.red });
    out += pop(badge('まよなか', { fill: '#3b4670', size: 42 }), t, c2 + 0.2, 420, 215, { end: c3 + 0.3 });
    out += lab(820, 772, 'セービンが ざぶとんを はこびこむ', win(t, c2 + 0.8, c3 - 0.1, 0.3), { size: 44, col: VB.cushionD });
    out += lab(820, 772, 'ざぶとんが ふえると、ひびきは みじかく', prog(t, c3 + 0.3, 0.3), { size: 44, col: VB.cushionD });
    out += lab(1690, 740, 'ぜんぶの せきに', nC >= 15 ? prog(t, c3, 0.3) : 0, { size: 36, col: VB.cushionD });
    return out + topBadge(nk > 0.5);
  },
});

// 9. 答え と みてみよう
const clapIcon = (t, st) => { const k = Math.abs(Math.sin(clamp((t - st) * 1.2, 0, 3) * Math.PI)); return `<ellipse cx="${f1(-26 - 20 * (1 - k))}" cy="0" rx="26" ry="42" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5" transform="rotate(-14)"/><ellipse cx="${f1(26 + 20 * (1 - k))}" cy="0" rx="26" ry="42" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5" transform="rotate(14)"/>` + (k > 0.85 ? `<path d="M -10 -70 L -18 -96 M 10 -70 L 18 -96 M 0 -74 L 0 -104" stroke="${VB.voice}" stroke-width="7" stroke-linecap="round"/>` : ''); };
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -530, s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 78, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['かたい かべで はねかえる', VB.back], ['すぐに もどって くる', C.accent], ['まざって ながく のびる', VB.voiceD]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c1b = cueF(1, 0.5), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 170);
      const items = [
        [okIcon(), 'おゆを ためて いない おふろで、てを パン', C.ink, c1],
        [okIcon(), 'ふとんの ある へやでも、てを パン', C.ink, c1b],
        [okIcon(), 'どっちが ながく のこる？ よそうしてから', C.ink, c2],
        [warnIcon(0.5), 'おふろの ゆかは すべる。はしらない', C.red, c3],
        [warnIcon(0.5), 'かならず おとなと いっしょに', C.red, c4],
      ];
      const isz = Math.min(...items.map(it => fit(it[1], 1010, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 100); });
      let p = card(600, 600, { fill: '#fff' });
      const cap = (s, col = C.ink) => ctext(0, 222, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c3 - 0.1, 0.3);
      if (p1 > 0) {
        let q = bathRoom('lkb', -270, -270, 260, 300, { tub: false }) + g(clapIcon(t, c1 + 0.6), { x: -140, y: -100 }) + ctext(-140, 60, 'おふろ', { size: 36, w: 900, fill: C.blueUi });
        const f2 = prog(t, c1b - 0.1, 0.3);
        q += g(futonRoom('lkf', 10, -270, 260, 300) + g(clapIcon(t, c1b + 0.4), { x: 100, y: -100 }) + ctext(140, 60, 'ふとんの へや', { size: 36, w: 900, fill: VB.woodD }), { o: f2 });
        q += g(ctext(-140, 130, '？', { size: 80, w: 900, fill: C.ochre }) + ctext(140, 130, '？', { size: 80, w: 900, fill: C.ochre }), { o: prog(t, c2, 0.3) });
        p += g(q + cap(t < c2 ? 'てを 1かい パン' : 'どっちが ながい？'), { o: p1 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = tilePat('lkt', 60, VB.floor) + `<rect x="-270" y="-270" width="540" height="440" rx="20" fill="url(#lkt)"/>`;
        [[-150, -60], [60, 40], [150, -150], [-40, -190]].forEach(([x, y], i) => { q += `<ellipse cx="${x}" cy="${y}" rx="${50 + i * 8}" ry="${20 + i * 3}" fill="#bfe6f7" stroke="#7fbfe0" stroke-width="4" opacity="0.9"/>`; });
        q += g(warnIcon(1.5), { x: 0, y: -40 });
        p += g(q + cap('すべるよ！ はしらない', C.red), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        // おとな と こども（かんたんな かお）
        let q = `<rect x="-270" y="-270" width="540" height="440" rx="20" fill="#fff6e4"/>`;
        q += `<path d="M -170 170 Q -170 10 -80 10 Q 10 10 10 170 Z" fill="${C.blueUi}"/><circle cx="-80" cy="-80" r="84" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="6"/><path d="M -160 -100 Q -150 -180 -80 -176 Q -10 -180 0 -100 Q -40 -140 -80 -136 Q -120 -140 -160 -100 Z" fill="${CH.hairB}"/><circle cx="-108" cy="-76" r="9" fill="${CH.line}"/><circle cx="-52" cy="-76" r="9" fill="${CH.line}"/><path d="M -104 -40 Q -80 -22 -56 -40" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/>`;
        q += `<path d="M 60 170 Q 60 80 130 80 Q 200 80 200 170 Z" fill="${CH.shirtB}"/><circle cx="130" cy="20" r="62" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="6"/><path d="M 70 6 Q 76 -50 130 -48 Q 184 -50 190 6 Q 160 -22 130 -20 Q 100 -22 70 6 Z" fill="${CH.hairB}"/><circle cx="110" cy="24" r="8" fill="${CH.line}"/><circle cx="150" cy="24" r="8" fill="${CH.line}"/><path d="M 114 48 Q 130 60 146 48" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
        p += g(`<clipPath id="lk4"><rect x="-270" y="-270" width="540" height="440" rx="20"/></clipPath><g clip-path="url(#lk4)">${q}</g>` + cap('おとなと いっしょに', C.red), { o: p4 });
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
    const pg = '「おふろで うたうと、どうして こえが よく ひびくの？」へ';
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
