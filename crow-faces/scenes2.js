// カラスは、人の顔をおぼえているってほんと？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const CR = { body: '#2e2e3a', wing: '#43435a', beak: '#55555f', sky: '#dff0fa', grass: '#a9d48f', gaa: '#e8412c', cave: '#c99866', caveHair: '#5a3a22', plain: '#f3ead2', plainLn: '#b9a877',
  ring: '#f6b500', skin: '#f6d6bd', hair: '#3a2a22', shirt: '#5f86a8', pants: '#3b4a5c', chick: '#5b5b6b', wire: '#6b6b75' };
// 向きつきで置く（dir=-1 で左向き）
const at = (inner, x, y, s = 1, dir = 1, o = 1, r = 0) => o <= 0.001 ? '' : `<g transform="translate(${F1(x)} ${F1(y)}) rotate(${F1(r)}) scale(${s * dir} ${s})" opacity="${clamp(o)}">${inner}</g>`;
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 170, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
// 「ガア！」
const gaa = (x, y, o, t, s = 1, ph = 0) => o <= 0 ? '' : g(text(0, 0, 'ガア！', { size: 58, w: 900, fill: CR.gaa, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }),
  { x, y: y - Math.abs(Math.sin(t * 6 + ph)) * 12, o, s: s * (1 + 0.08 * Math.sin(t * 12 + ph)), r: Math.sin(t * 5 + ph) * 5 });
const hush = (x, y, o, s = 1) => o <= 0 ? '' : g(text(0, 0, 'しーん', { size: 54, w: 900, fill: C.muted, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x, y, o, s });

// ---------- カラス（横向き。右が前。足もとが 0,0） ----------
function crow(t, { open = 0, fly = false, ring = null, angry = false, col = CR.body, ph = 0, chick = false } = {}) {
  const o = Math.max(0, open * (0.55 + 0.45 * Math.sin(t * 14 + ph * 2.3)));
  let s = '';
  if (!fly) s += `<path d="M -6 -30 L -6 -2 M -6 -2 l -11 2 M -6 -2 l 11 2 M 12 -30 L 12 -2 M 12 -2 l -11 2 M 12 -2 l 11 2" stroke="#6a6a72" stroke-width="5" stroke-linecap="round" fill="none"/>` + (ring ? `<rect x="-12" y="-19" width="12" height="10" rx="2.5" fill="${ring}" stroke="#a87a00" stroke-width="1.5"/>` : '');
  s += `<path d="M -36 -62 L -106 -34 L -98 -54 L -40 -82 Z" fill="${col}"/><ellipse cx="-4" cy="-60" rx="54" ry="36" transform="rotate(-16 -4 -60)" fill="${col}"/><circle cx="40" cy="-94" r="${chick ? 33 : 29}" fill="${col}"/>`;
  s += `<path d="M 62 -106 Q 94 -106 110 -91 L 62 -88 Z" fill="${chick ? '#7a7466' : CR.beak}" transform="rotate(${F1(-o * 22)} 62 -94)"/><path d="M 62 -93 L 100 -89 L 62 -81 Z" fill="${chick ? '#6a6456' : '#44444c'}" transform="rotate(${F1(o * 16)} 62 -88)"/>`;
  s += `<circle cx="48" cy="-101" r="8.5" fill="#fff"/><circle cx="50.5" cy="-101" r="4.4" fill="#111"/>` + (angry ? `<path d="M 35 -116 L 60 -108" stroke="#111" stroke-width="5.5" stroke-linecap="round"/>` : '');
  if (fly) s += `<g transform="translate(-10 -72) scale(1 ${F1(Math.sin(t * 13 + ph))})"><path d="M 30 0 L -34 0 L -76 -92 L -8 -58 Z" fill="${CR.wing}"/></g>`;
  else s += `<path d="M 22 -72 Q -10 -94 -54 -62 Q -30 -34 22 -72 Z" fill="${CR.wing}"/>`;
  return s;
}
// ---------- お面（中心が顔のまん中） ----------
function mask(kind) {
  if (kind === 'cave') return `<path d="M -72 -10 Q -96 -92 -42 -86 Q -18 -116 12 -90 Q 56 -108 66 -62 Q 94 -40 72 -6 L 66 44 Q 40 22 0 22 Q -40 22 -66 44 Z" fill="${CR.caveHair}"/>` +
    `<ellipse cx="0" cy="0" rx="58" ry="70" fill="${CR.cave}"/><path d="M -57 16 Q -52 90 0 94 Q 52 90 57 16 Q 30 46 0 42 Q -30 46 -57 16 Z" fill="${CR.caveHair}"/>` +
    `<path d="M -52 -24 Q -28 -44 -5 -20 M 52 -24 Q 28 -44 5 -20" stroke="#4a2e1a" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="-25" cy="-4" rx="11" ry="8" fill="#1e1d19"/><ellipse cx="25" cy="-4" rx="11" ry="8" fill="#1e1d19"/>` +
    `<path d="M -9 4 Q -16 28 0 30 Q 16 28 9 4 Z" fill="#b07f50"/><path d="M -20 60 Q 0 50 20 60" stroke="#f3e6cf" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  return `<ellipse rx="58" ry="70" fill="${CR.plain}" stroke="${CR.plainLn}" stroke-width="5"/><ellipse cx="-24" cy="-10" rx="11" ry="8" fill="#1e1d19"/><ellipse cx="24" cy="-10" rx="11" ry="8" fill="#1e1d19"/>` +
    `<path d="M -3 4 L -6 24 L 6 24" stroke="${CR.plainLn}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M -16 44 Q 0 50 16 44" stroke="${CR.plainLn}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}
// ---------- おとな（前向き。足もとが 0,0。kind があれば お面をかぶる） ----------
function person(kind = null, { shirt = CR.shirt, rot = 0, hat = false, net = false } = {}) {
  let s = '';
  if (net) s += `<line x1="65" y1="-162" x2="150" y2="-400" stroke="#8a6a3a" stroke-width="9" stroke-linecap="round"/><ellipse cx="166" cy="-446" rx="62" ry="50" fill="rgba(255,255,255,0.55)" stroke="#8a6a3a" stroke-width="7"/><path d="M 120 -470 L 212 -422 M 112 -440 L 196 -400 M 140 -492 L 222 -448 M 206 -484 L 126 -412 M 222 -462 L 150 -400 M 180 -494 L 108 -432" stroke="#b9b09a" stroke-width="2.5"/>`;
  s += `<rect x="-34" y="-160" width="28" height="150" rx="12" fill="${CR.pants}"/><rect x="6" y="-160" width="28" height="150" rx="12" fill="${CR.pants}"/>` +
    `<path d="M -42 -16 Q -42 0 -24 0 L -4 0 L -4 -18 Z" fill="#4a3a30"/><path d="M 42 -16 Q 42 0 24 0 L 4 0 L 4 -18 Z" fill="#4a3a30"/>` +
    `<rect x="-78" y="-316" width="26" height="150" rx="13" fill="${shirt}"/><rect x="52" y="-316" width="26" height="150" rx="13" fill="${shirt}"/><circle cx="-65" cy="-162" r="14" fill="${CR.skin}"/><circle cx="65" cy="-162" r="14" fill="${CR.skin}"/>` +
    `<rect x="-56" y="-330" width="112" height="190" rx="34" fill="${shirt}"/><rect x="-14" y="-350" width="28" height="30" fill="${CR.skin}"/>` +
    `<circle cx="0" cy="-388" r="52" fill="${CR.skin}"/><path d="M -53 -386 Q -56 -446 0 -444 Q 56 -446 53 -386 Q 40 -420 0 -420 Q -40 -420 -53 -386 Z" fill="${CR.hair}"/>`;
  if (!kind) s += `<circle cx="-18" cy="-384" r="5.5" fill="${CR.hair}"/><circle cx="18" cy="-384" r="5.5" fill="${CR.hair}"/><path d="M -12 -364 Q 0 -354 12 -364" fill="none" stroke="${CR.hair}" stroke-width="4.5" stroke-linecap="round"/>`;
  else s += `<g transform="translate(0 -386) rotate(${F1(rot)}) scale(0.92)">${mask(kind)}</g>`;
  if (hat) s += `<path d="M -66 -398 Q -66 -486 0 -486 Q 66 -486 66 -398 Z" fill="#35657f"/><rect x="-100" y="-404" width="200" height="18" rx="9" fill="#2a5168"/>`;
  return s;
}
// 大学の庭
function campus() {
  let s = `<rect width="1920" height="1080" fill="${CR.sky}"/>` + cloud(260, 220, 0.8) + cloud(1640, 170, 0.9);
  s += `<rect x="520" y="360" width="880" height="270" fill="#eadfca"/><path d="M 480 364 L 960 220 L 1440 364 Z" fill="#b9735c"/><rect x="900" y="268" width="120" height="16" rx="8" fill="#f4ead8"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${566 + i * 126}" y="400" width="34" height="230" fill="#f7efe0"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${622 + i * 126}" y="440" width="48" height="70" rx="6" fill="#bcd9e8"/>`;
  s += `<rect x="0" y="620" width="1920" height="460" fill="${CR.grass}"/>` + tree(180, 660, 1.5) + tree(1760, 650, 1.3, '#4a9a55');
  return s;
}
// 電線（とまり木）
const wire = (x0, x1, y) => `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${CR.wire}" stroke-width="7" stroke-linecap="round"/>`;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${CR.sky}"/>` + cloud(380, 200, 0.9) + cloud(1300, 150, 0.7);
    out += `<rect x="860" y="470" width="1060" height="310" fill="#d9d4c8"/><rect x="860" y="460" width="1060" height="22" fill="#c4beb0"/>`;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) out += `<rect x="${868 + i * 120 + (r % 2) * 60}" y="${490 + r * 72}" width="110" height="62" rx="4" fill="none" stroke="#c4beb0" stroke-width="3"/>`;
    out += `<rect x="0" y="770" width="1920" height="310" fill="#b9bcc0"/><rect x="0" y="770" width="1920" height="10" fill="#a4a7ab"/>`;
    // ゴミ置き場（ふくろとネット）
    const bag = (x, y, r, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${c}" stroke="#c9cdd2" stroke-width="3"/><path d="M ${x - 8} ${y - r * 0.8} l 8 -18 l 8 18 Z" fill="${c}" stroke="#c9cdd2" stroke-width="3"/>`;
    out += bag(1150, 730, 62, '#f4f6f8') + bag(1270, 722, 70, '#eef1f4') + bag(1390, 734, 58, '#f4f6f8') + bag(1210, 660, 54, '#eef1f4') + bag(1330, 650, 56, '#f4f6f8');
    let net = ''; for (let i = 0; i <= 12; i++) net += `<line x1="${1060 + i * 34}" y1="590" x2="${1040 + i * 38}" y2="790" stroke="#e2b93b" stroke-width="3"/>`;
    for (let i = 0; i <= 5; i++) net += `<line x1="${1060 - i * 4}" y1="${590 + i * 40}" x2="${1468 + i * 6}" y2="${590 + i * 40}" stroke="#e2b93b" stroke-width="3"/>`;
    out += `<path d="M 1060 590 L 1468 590 L 1498 790 L 1040 790 Z" fill="#f6d86b" opacity="0.28"/>` + net;
    const st = prog(t, cue(1) - 0.2, 0.4);
    // 地面のカラス（ついばむ → こっちを見る）
    const peck = st > 0 ? 0 : Math.max(0, Math.sin(t * 5)) * 26;
    out += at(crow(t, {}), 980, 800, 1.15, st > 0.5 ? -1 : 1, 1, st > 0.5 ? 0 : peck);
    // へいの上のカラス
    out += at(crow(t, {}), 1560, 462, 1.5, -1, 1, st > 0 ? -6 * st : Math.sin(t * 1.2) * 3);
    const lO = win(t, cue(1) + 0.3, cue(3) - 0.2, 0.3);
    if (lO > 0) out += g(`<line x1="1470" y1="318" x2="700" y2="640" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 20" stroke-linecap="round"/><line x1="900" y1="690" x2="700" y2="700" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 20" stroke-linecap="round"/>` +
      text(1290, 250, 'じーっ', { size: 60, w: 900, fill: C.ochre, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { o: lO });
    const wide = t > cue(1) && t < cue(3) ? 'wide' : null;
    out += kidShow('S', t, 330, 840, { s: 0.5, start: 0, n: 0, enter: 'pop', bubble: false, eyes: wide, look: [6, -3] });
    out += kidShow('B', t, 560, 840, { s: 0.5, start: 0, n: 1, enter: 'pop', eyes: wide, look: [6, -3] });
    out += topBadge();
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      const TT = (inner, y, st) => g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += TT(`<tspan fill="${C.blueUi}">カラス</tspan>は ひとの かおを`, 350, t0 + 0.6) + TT(`おぼえて いるって ほんと？`, 520, t0 + 1.1);
      out += pop(at(crow(t, {}), 0, 0, 1.5, 1), t, t0 + 1.7, 780, 800) + pop(g(mask('cave'), { s: 1.3 }), t, t0 + 1.9, 1120, 700);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = win(t, 0.2, cue(1) - 0.1, 0.35);
    if (aO > 0) {
      const d0 = cueE(0) - cue(0);
      let a = `<rect x="0" y="720" width="1920" height="360" fill="${C.paperSoft}"/><line x1="0" y1="720" x2="1920" y2="720" stroke="${C.line}" stroke-width="6"/>`;
      a += at(person('cave', { net: true }), 520, 800, 1.0);
      for (let i = 0; i < 7; i++) a += pop(at(crow(t, { ph: i }), 0, 0, 0.95, -1), t, cue(0) + 0.45 * d0 + i * 0.22, 960 + (i % 4) * 190 + (i > 3 ? 95 : 0), i > 3 ? 800 : 620);
      a += note('アメリカの だいがく', t, 0.5, 1e9, C.muted, 1250, 170);
      a += tag(240, 330, 'こわい おめん', 462, 410, prog(t, cue(0) + 0.25 * d0, 0.3), { col: C.redUi, size: 46 });
      a += pop(badge('7わ つかまえた', { fill: C.blueUi, size: 52 }), t, cue(0) + 0.45 * d0 + 1.6, 1250, 330);
      out += g(a, { o: aO });
    }
    if (t > cue(1) - 0.2) {
      out += pop(text(0, 0, 'おこったのは どの カラス？', { size: 68, w: 900 }), t, cue(1) - 0.2, 780, 200);
      const opts = [['①', 'つかまって いない カラスや ひなも'], ['②', 'つかまった 7わだけ'], ['③', 'どんな ひとにも おこるように なった']];
      const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 980, 54)));
      opts.forEach(([n, s], i) => {
        const on = cur === i + 2;
        out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
          `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
          text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 2) - 0.2, 780, 384 + i * 166);
      });
      out += pop(g(mask('cave'), { s: 1.15 }), t, cue(1) + 0.2, 1680, 300);
      out += pop(at(crow(t, { open: 1, angry: true }), 0, 0, 1.3, -1), t, cue(1) + 0.7, 1700, 760);
      out += gaa(1530, 590, prog(t, cue(1) + 1.0, 0.3), t, 0.9);
      const c0 = cueE(4) + 0.3;
      [3, 2, 1].forEach((n, i) => {
        const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
        if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1700, y: 522, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
      });
    }
    return out;
  },
});

// 3. お面をかぶって、7羽をつかまえた
SCENES.push({
  id: 'trap',
  draw(t) {
    let out = campus() + topBadge();
    const PX = 480, PY = 800, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const m0 = cue(0) + 0.55 * d0, mk = eo(prog(t, m0, 0.8));
    out += at(person(mk >= 1 ? 'cave' : null, { net: t > cue(1) - 0.3 }), PX, PY, 1.0);
    if (mk < 1) out += g(mask('cave'), { x: lerp(PX + 150, PX, mk), y: lerp(PY - 200, PY - 386, mk), s: 0.92 });
    out += note('2006ねん ワシントンだいがく', t, 0.4, cue(1) - 0.2, C.muted, 1180, 170, 800);
    out += tag(PX + 330, PY - 500, 'げんしじんの おめん', PX + 50, PY - 400, win(t, m0 + 0.9, cue(1) - 0.2, 0.3), { col: C.redUi, size: 46 });
    // 7わ
    const fl0 = cue(2) + 0.62 * d2;
    for (let i = 0; i < 7; i++) {
      const x0 = 860 + i * 136, y0 = 800 - (i % 2) * 70, st = cue(1) - 0.4 + i * 0.08, ct = cue(1) + 0.25 * d1 + i * (0.6 * d1 / 7);
      const ft = Math.max(0, t - fl0 - i * 0.12), flying = ft > 0;
      const x = x0 + 260 * ft * ft + 60 * ft, y = y0 - 330 * ft * ft - 40 * ft;
      const ring = t > cue(2) + 0.25 * d2 + i * 0.08 ? CR.ring : null;
      out += pop(at(crow(t, { ph: i, fly: flying, ring }), 0, 0, 0.9, 1, 1, flying ? -22 : 0), t, st, x, y);
      if (!flying) out += pop(`<circle r="26" fill="${C.blueUi}"/>` + text(0, 2, String(i + 1), { size: 34, w: 900, fill: '#fff' }), t, ct, x0 + 14, y0 - 150, { end: cue(2) - 0.1 });
    }
    out += note('7わ つかまえた', t, cue(1) + 0.85 * d1, cue(2) - 0.2, C.blueUi, 1180, 170, 800);
    out += note('あしに めじるしの わ', t, cue(2) + 0.25 * d2, fl0, C.ochre, 960, 170, 700);
    out += note('わを つけて、はなす', t, fl0 + 0.1, 1e9, C.accent, 960, 170, 700);
    // 足のアップ
    const zO = win(t, cue(2) + 0.2, fl0 + 0.3, 0.3);
    if (zO > 0) out += g(`<circle r="170" fill="#fff" stroke="${C.ochre}" stroke-width="8"/><clipPath id="trz"><circle r="164"/></clipPath><g clip-path="url(#trz)"><ellipse cx="-10" cy="-190" rx="210" ry="120" fill="${CR.body}"/>` +
      `<path d="M -50 -90 L -50 120 M -50 120 l -50 14 M -50 120 l 46 16 M 60 -90 L 60 120 M 60 120 l -46 16 M 60 120 l 50 14" stroke="#6a6a72" stroke-width="22" stroke-linecap="round" fill="none"/>` +
      `<rect x="-74" y="0" width="48" height="44" rx="10" fill="${CR.ring}" stroke="#a87a00" stroke-width="5"/></g>`, { x: 1590, y: 400, o: zO, s: Math.max(0.001, back(prog(t, cue(2) + 0.2, 0.45))) });
    return out;
  },
});

// 4. お面の人だけに、ガアガア
SCENES.push({
  id: 'scold',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${CR.sky}"/>` + cloud(960, 170, 0.7) + `<rect x="0" y="690" width="1920" height="390" fill="${CR.grass}"/>` + topBadge();
    const LX = 480, RX = 1440, PY = 800, WY = 400, d1 = cueE(1) - cue(1);
    const side = (cx, kind, ang, o, shirt, slide) => {
      let s = wire(cx - 390, cx + 390, WY) + `<rect x="${cx - 396}" y="${WY - 30}" width="12" height="330" fill="${CR.wire}"/><rect x="${cx + 384}" y="${WY - 30}" width="12" height="330" fill="${CR.wire}"/>`;
      for (let i = 0; i < 4; i++) {
        const x = cx + [-310, -140, 140, 310][i], hop = ang > 0 ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 16 * ang : 0;
        s += at(crow(t, { open: ang, angry: ang > 0.5, ph: i }), x, WY - hop, 0.95, i < 2 ? 1 : -1, 1, (i < 2 ? 20 : -20) * ang);
        if (ang > 0.5 && i !== 2) s += gaa(cx + [-290, -190, 0, 270][i], WY + [70, 150, 0, 90][i], Math.sin(t * 4 + i * 1.6) > -0.3 ? 1 : 0, t, 0.8, i);
      }
      s += at(person(kind, { shirt }), cx + slide, PY - Math.abs(Math.sin(t * 6)) * (slide ? 10 : 3), 0.8);
      return g(s, { o });
    };
    const ang = eo(prog(t, cue(1) + 0.2, 0.6));
    const sl = (1 - eo(prog(t, cue(0), 1.8))) * -420;
    out += side(LX, 'cave', ang, prog(t, 0.2, 0.4), CR.shirt, sl);
    out += note('おめんを かぶって あるく', t, cue(0) + 0.5, cue(1) - 0.2, C.muted, LX + 60, 190, 640);
    out += note('げんしじんの おめん', t, cue(1) + 0.2, 1e9, C.redUi, LX + 60, 190, 640);
    const rO = prog(t, cue(2) - 0.3, 0.5);
    out += side(RX, 'plain', 0, rO, '#8a7fb0', 0);
    out += note('べつの おめん', t, cue(2) - 0.1, 1e9, C.blueUi, RX, 190, 640);
    out += hush(RX + 200, 560, prog(t, cue(2) + 0.8, 0.3));
    out += pop(badge('この おめんの ひとに だけ！', { fill: CR.gaa, size: 36 }), t, cue(1) + 0.55 * d1, LX + 345, 650, { end: cue(2) - 0.4 });
    out += kidShow('S', t, 960, 845, { s: 0.5, start: cue(3) - 1.0, n: 0, bubble: false });
    out += talkBubble('S', 960, 520, 960, 845 - 452 * 0.5 - 8);
    return out;
  },
});

// 5. かくしても、さかさでも見ぬく
SCENES.push({
  id: 'upside',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const W = 780, H = 560, CY = 450;
    const cardAt = (cx, id, opt, lab, st, rt) => {
      const o = prog(t, st, 0.4); if (o <= 0) return '';
      let s = card(W, H, { fill: '#eaf4fb' }) + `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})"><rect x="${-W / 2}" y="150" width="${W}" height="200" fill="${CR.grass}"/>` +
        at(person('cave', opt), -60, 590, 1.5) + `</g>`;
      const ang = eo(prog(t, rt, 0.5));
      s += `<path d="M 390 -100 L 190 -100" stroke="#7a5a3a" stroke-width="16" stroke-linecap="round"/>` + at(crow(t, { open: ang, angry: ang > 0.5 }), 280, -108 - Math.abs(Math.sin(t * 8)) * 12 * ang, 1.05, -1, 1, -16 * ang);
      s += gaa(60, -212, ang > 0.5 ? 1 : 0, t, 0.9);
      s += pop(badge('みぬいた！', { fill: CR.gaa, size: 44 }), t, rt + 0.5, 230, 200);
      return g(s, { x: cx, y: CY, o }) + pop(badge(lab, { fill: C.blueUi, size: 44 }), t, st + 0.3, cx, 790);
    };
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    out += cardAt(500, 'up1', { hat: true }, 'ぼうしで はんぶん かくす', cue(0) - 0.2, cue(0) + 0.6 * d0);
    out += cardAt(1420, 'up2', { rot: 180 * eio(prog(t, cue(1) + 0.3, 0.9)) }, 'さかさまに かぶる', cue(1) - 0.3, cue(1) + 0.55 * d1);
    return out;
  },
});

// 6. つかまっていないカラスや、ひなにも伝わった
SCENES.push({
  id: 'learn',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${CR.sky}"/><rect x="0" y="700" width="1920" height="380" fill="${CR.grass}"/>`;
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    const aO = win(t, 0, cue(1) - 0.1, 0.35), bO = win(t, cue(1) - 0.1, cue(2) - 0.1, 0.35), cO = prog(t, cue(2) - 0.1, 0.35);
    if (aO > 0) {
      const WY = 440, ringed = [1, 6];
      let a = wire(120, 1800, WY);
      for (let i = 0; i < 9; i++) {
        const x = 280 + i * 170, rg = ringed.includes(i), ang = rg ? 0 : 1;
        a += at(crow(t, { open: ang, angry: !rg, ph: i, ring: rg ? CR.ring : null }), x, WY - (rg ? 0 : Math.abs(Math.sin(t * 8 + i * 1.3)) * 14), 0.76, i < 5 ? 1 : -1, 1, rg ? 0 : (i < 5 ? 14 : -14));
        if (rg) a += `<circle cx="${x + (i < 5 ? -6 : 6)}" cy="${WY - 11}" r="20" fill="none" stroke="${CR.ring}" stroke-width="6" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"/>`;
      }
      a += gaa(380, 250, 1, t, 0.8, 1) + gaa(900, 240, 1, t, 0.8, 2) + gaa(1560, 250, 1, t, 0.8, 3);
      a += tag(400, 600, 'わが ある＝つかまった カラス', 444, 458, prog(t, cue(0) + 0.3, 0.3), { col: C.ochre, size: 40 });
      a += pop(badge('さわぐのは、つかまって いない カラスが おおい', { fill: CR.gaa, size: 40 }), t, cue(0) + 0.5 * d0, 1370, 600);
      a += at(person('cave'), 770, 845, 0.5);
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      const alone = prog(t, cue(1) + 0.52 * d1, 0.6);
      let b = `<rect x="150" y="150" width="70" height="700" fill="#7a5a3a"/><path d="M 200 600 L 900 570 L 900 590 L 200 640 Z" fill="#7a5a3a"/>` + `<circle cx="170" cy="310" r="150" fill="#3f8f4a"/><circle cx="320" cy="390" r="100" fill="#4a9a55"/>`;
      b += at(crow(t, { open: 1 - alone, angry: true, ph: 1 }), 760, 574 - Math.abs(Math.sin(t * 8)) * 12 * (1 - alone), 1.2, 1, 1 - alone * 0.85, 10);
      if (alone > 0.3) b += g(`<ellipse cx="760" cy="500" rx="90" ry="80" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="12 12"/>` + ctext(800, 384, 'おやは いない', { size: 36, w: 900, fill: C.muted }), { o: alone });
      b += at(crow(t, { open: alone, angry: alone > 0.5, col: CR.chick, chick: true, ph: 2 }), 470, 566 - Math.abs(Math.sin(t * 9)) * 8 * alone, 0.62, 1, 1, 8 * alone);
      b += `<path d="M 380 560 Q 470 640 560 560 Q 540 600 470 606 Q 400 600 380 560 Z" fill="#9a7438"/><path d="M 372 562 L 570 558 M 384 574 L 558 566 M 392 586 L 540 590" stroke="#7a5a2a" stroke-width="5" stroke-linecap="round"/>`;
      b += tag(470, 760, 'ひな', 470, 610, 1, { col: C.blueUi, size: 44 }) + tag(760, 740, 'おや', 760, 590, 1 - alone, { col: C.ink, size: 44 });
      b += gaa(940, 420, alone < 0.5 ? 1 : 0, t, 0.9) + gaa(570, 440, alone > 0.6 ? 1 : 0, t, 0.75, 2);
      b += at(person('cave'), 1420, 830, 0.85);
      if (alone < 0.4) b += `<path d="M 520 500 Q 600 440 690 470" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 18" stroke-linecap="round"/>`;
      b += note('おやが さわぐのを みた ひな', t, cue(1) + 0.3, cue(1) + 0.5 * d1, C.blueUi, 1180, 190, 800);
      b += note('おやが いなくても さわぐ', t, cue(1) + 0.52 * d1, 1e9, CR.gaa, 1180, 190, 800);
      out += g(b, { o: bO });
    }
    if (cO > 0) {
      let c = '', n = 0;
      const row = (y, x0, k) => { c += wire(x0 - 70, x0 + (k - 1) * 120 + 70, y); for (let i = 0; i < k; i++, n++) { const x = x0 + i * 120, dir = x < 960 ? 1 : -1;
        c += pop(at(crow(t, { open: 1, angry: true, ph: n }), 0, -Math.abs(Math.sin(t * 8 + n * 1.3)) * 10, 0.6, dir, 1, 12 * dir), t, cue(2) - 0.1 + n * 0.05, x, y); } };
      row(300, 180, 14); row(450, 180, 14); row(600, 1160, 5);
      c += at(person('cave'), 860, 845, 0.5);
      c += pop(badge('30わ いじょうで さわぐ ことも', { fill: CR.gaa, size: 44 }), t, cue(2) + 0.8, 1390, 730);
      out += g(c, { o: cO });
      out += kidShow('B', t, 170, 850, { s: 0.5, start: cue(3) - 1.0, n: 0 });
    }
    out += topBadge();
    return out;
  },
});

// 7. さわぎは、約17年つづいた
SCENES.push({
  id: 'years',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const X0 = 260, X1 = 1660, AY = 690, yx = y => X0 + (X1 - X0) * (y - 2006) / 17, XP = yx(2013);
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const rev = t < cue(1) ? lerp(X0, XP, eio(prog(t, cue(0) + 0.2, d0 * 0.8))) : t < cue(2) ? lerp(XP, yx(2020), eio(prog(t, cue(1), d1))) : lerp(yx(2020), X1, eio(prog(t, cue(2), d2 * 0.75)));
    out += ctext(X0 + 70, 235, 'さわぎの おおさ', { size: 38, w: 900, fill: C.muted }) + `<line x1="${X0}" y1="270" x2="${X0}" y2="${AY}" stroke="${C.line}" stroke-width="6"/>`;
    out += `<clipPath id="yrc"><rect x="${X0}" y="200" width="${F1(rev - X0)}" height="${AY - 200}"/></clipPath><path clip-path="url(#yrc)" d="M ${X0} ${AY - 60} C ${X0 + 300} ${AY - 90} ${XP - 140} 310 ${XP} 310 C ${XP + 190} 310 ${X1 - 380} ${AY - 40} ${X1} ${AY} L ${X0} ${AY} Z" fill="#f2b3a6" stroke="${CR.gaa}" stroke-width="7" stroke-linejoin="round"/>`;
    out += `<line x1="${X0 - 40}" y1="${AY}" x2="${X1 + 60}" y2="${AY}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
    [[2006, 0.3], [2013, cue(0) + 0.3 * d0], [2023, cue(2) + 0.3 * d2]].forEach(([y, st]) => { out += `<line x1="${yx(y)}" y1="${AY - 14}" x2="${yx(y)}" y2="${AY + 14}" stroke="${C.ink}" stroke-width="7"/>` + pop(ctext(0, 0, y + 'ねん', { size: 44, w: 900, fill: C.ink }), t, st, yx(y), AY + 44); });
    out += pop(g(mask('cave'), { s: 0.75 }), t, 0.5, X0 - 110, AY - 120);
    // 2013ねん：いちばん
    const pk = prog(t, cue(0) + 0.75 * d0, 0.3);
    if (pk > 0) { for (let i = 0; i < 5; i++) out += pop(at(crow(t, { open: 1, angry: true, ph: i }), 0, -Math.abs(Math.sin(t * 8 + i)) * 8, 0.55, i < 3 ? 1 : -1, 1, i < 3 ? 12 : -12), t, cue(0) + 0.75 * d0 + i * 0.08, XP - 200 + i * 100, 290);
      out += pop(badge('いちばん おおい', { fill: CR.gaa, size: 40 }), t, cue(0) + 0.8 * d0, XP + 20, 160); }
    out += pop(badge('すこしずつ へる', { fill: C.blueUi, size: 40 }), t, cue(1) + 0.3, yx(2018) + 90, 400, { end: cue(2) + 0.4 * d2 });
    // 2023ねん：さわがない
    const e0 = cue(2) + 0.72 * d2;
    out += pop(at(person('cave'), 0, 0, 0.5), t, e0 - 0.4, X1 + 20, AY - 6) + pop(at(crow(t, {}), 0, 0, 0.7, -1), t, e0 - 0.2, X1 + 150, AY - 6) + hush(X1 + 110, AY - 280, prog(t, e0, 0.3), 0.85);
    out += pop(badge('さわぐ カラスは いない', { fill: C.accent, size: 40 }), t, e0 + 0.2, X1 - 200, 320);
    // やく17ねん
    const br = prog(t, cue(2) + 0.2, d2 * 0.4);
    if (br > 0) { const bx = lerp(X0, X1, eo(br));
      out += `<line x1="${X0}" y1="${AY + 118}" x2="${F1(bx)}" y2="${AY + 118}" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round"/><line x1="${X0}" y1="${AY + 102}" x2="${X0}" y2="${AY + 134}" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round"/>` + (br >= 1 ? `<line x1="${X1}" y1="${AY + 102}" x2="${X1}" y2="${AY + 134}" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round"/>` : '');
      out += pop(badge('やく 17ねん', { fill: C.ochre, size: 46 }), t, cue(2) + 0.2 + d2 * 0.25, 960, AY + 118); }
    return out;
  },
});

// 8. 脳でも「こわい」がはたらく
SCENES.push({
  id: 'brain',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(3) - cue(3), K = cue(3);
    const HX = 500, HY = 500, ph = t < cue(1) - 0.2 ? 0 : t < K - 0.2 ? 1 : 2;
    const fear = win(t, cue(1) + 0.45 * d1, K - 0.2, 0.4), pulse = 0.65 + 0.35 * Math.sin(t * 6);
    // カラスの頭（右向き）と脳
    let h = `<path d="M -150 330 Q -260 120 -170 -60 L 120 160 Q 60 300 70 330 Z" fill="${CR.body}"/><circle r="230" fill="${CR.body}"/>` +
      `<path d="M 200 -70 Q 380 -70 470 20 L 208 36 Z" fill="${CR.beak}"/><path d="M 206 20 L 430 40 L 200 92 Z" fill="#44444c"/>` +
      `<circle cx="120" cy="-60" r="34" fill="#fff"/><circle cx="130" cy="-60" r="${F1(17 + 5 * fear)}" fill="#111"/><circle cx="136" cy="-68" r="6" fill="#fff"/>`;
    const bO = prog(t, cue(0) + 0.55 * d0, 0.5);
    h += g(`<path d="M -170 -40 Q -180 -150 -70 -160 Q 40 -170 70 -90 Q 90 -20 20 20 Q -60 50 -130 30 Q -168 10 -170 -40 Z" fill="#f4b9b0" stroke="#d98a80" stroke-width="6"/>` +
      `<path d="M -130 -70 Q -90 -110 -50 -80 Q -10 -120 30 -90 M -140 -20 Q -100 -50 -60 -20 Q -20 -50 20 -30" fill="none" stroke="#d98a80" stroke-width="5" stroke-linecap="round"/>` +
      (fear > 0 ? `<ellipse cx="-40" cy="-10" rx="62" ry="44" fill="${CR.gaa}" opacity="${F1(0.45 * fear * pulse * 100) / 100}" filter="url(#soft)"/><ellipse cx="-40" cy="-10" rx="34" ry="24" fill="${CR.gaa}" opacity="${F1(fear * pulse * 100) / 100}"/>` : ''), { o: bO });
    out += g(h, { x: HX, y: HY, s: 0.9 });
    out += tag(HX - 150, 190, 'のう', HX - 80, HY - 120, bO * (1 - prog(t, cue(1) + 0.2, 0.3)), { col: '#c9695c', size: 46 });
    out += note('2012ねん 12わの カラス', t, 0.4, cue(1) - 0.2, C.muted, 1250, 170, 800);
    // お面
    const MX1 = 1210, MX2 = 1580, MY = 440;
    const m1 = prog(t, cue(0) + 0.3 * d0, 0.4), m2 = prog(t, cue(0) + 0.45 * d0, 0.4);
    out += g(mask('cave'), { x: MX1, y: MY + (ph === 1 ? Math.sin(t * 3) * 6 : 0), s: 1.7 * Math.max(0.001, back(m1)), o: m1 * (ph === 2 ? 0.3 : 1) });
    out += g(mask('plain'), { x: MX2, y: MY + (ph === 2 ? Math.sin(t * 3) * 6 : 0), s: 1.7 * Math.max(0.001, back(m2)), o: m2 * (ph === 1 ? 0.3 : 1) });
    out += g(ctext(MX1, MY + 190, 'こわい おめん', { size: 44, w: 900, fill: C.redUi }), { o: m1 * (ph === 2 ? 0.3 : 1) }) + g(ctext(MX2, MY + 190, 'やさしい おめん', { size: 44, w: 900, fill: C.accent }), { o: m2 * (ph === 1 ? 0.3 : 1) });
    out += note('こわい おめんを みた とき', t, cue(1) + 0.2, K - 0.2, C.redUi, 1390, 170, 800);
    if (fear > 0) out += tag(HX + 560, 770, '「こわい」を おぼえる ばしょに にた ところ', HX - 20, HY + 6, fear * prog(t, cue(2) + 0.2, 0.3), { col: CR.gaa, size: 38 });
    // えさをくれた人
    const k2 = prog(t, K + 0.2, 0.4);
    if (k2 > 0) {
      out += note('えさを くれた、やさしい おめんの ひと', t, K + 0.2, 1e9, C.accent, 1390, 170, 900);
      let f = `<path d="M -70 0 Q -70 44 0 44 Q 70 44 70 0 Z" fill="#c9a06a" stroke="#9a7438" stroke-width="5"/>`;
      for (let i = 0; i < 6; i++) f += `<circle cx="${-40 + i * 16}" cy="${-6 - (i % 2) * 8}" r="9" fill="#8a5a2a"/>`;
      out += pop(f, t, K + 0.25 * d2, MX2 - 190, MY + 60);
      out += pop(badge('「だいじな なかま」のように みて いたらしい', { fill: C.accent, size: 40 }), t, K + 0.55 * d2, 1330, 760);
      out += pop(`<path d="M 0 30 C -60 -20 -30 -70 0 -36 C 30 -70 60 -20 0 30 Z" fill="#e8798a"/>`, t, K + 0.6 * d2, HX + 250, 230);
    }
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -540, L1 = 'つかまって いない カラスや ひなも';
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: fit(L1, 960, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += wire(360, 1260, 640);
      for (let i = 0; i < 4; i++) a += pop(at(crow(t, { open: 1, angry: true, ph: i }), 0, -Math.abs(Math.sin(t * 8 + i)) * 10, 0.9, 1, 1, 12), t, 2.0 + i * 0.15, 460 + i * 170, 640);
      a += pop(at(crow(t, { open: 1, angry: true, col: CR.chick, chick: true, ph: 5 }), 0, -Math.abs(Math.sin(t * 9)) * 8, 0.55, 1, 1, 8), t, 2.7, 1130, 640);
      a += pop(g(mask('cave'), { s: 1.3 }), t, 2.3, 1500, 580) + gaa(1280, 500, prog(t, 2.6, 0.3), t, 0.9);
      a += pop(badge('アメリカの カラスで わかった こと', { fill: C.muted, size: 44 }), t, cue(1) + 0.2, 960, 780);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(2) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const d2 = cueE(2) - cue(2), d4 = cueE(4) - cue(4);
      const items = [
        [dot(C.blueUi), 'カラスは ひとの どこを みて いる？', C.ink, cue(2) + 0.3 * d2],
        [dot(C.accent), 'とおくから ながめる', C.ink, cue(2) + 0.72 * d2],
        [warn, 'えさを あげない・おいかけない', C.red, cue(3) + 0.2],
        [warn, 'すに ちかづかない', C.red, cue(4) + 0.2],
        [warn, 'はるから なつは、とくに はなれて とおる', C.red, cue(4) + 0.4 * d4],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520, clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const sky = `<rect x="-280" y="-270" width="560" height="540" fill="${CR.sky}"/><rect x="-280" y="150" width="560" height="120" fill="${CR.grass}"/>`;
      const kid = `<line x1="-8" y1="-4" x2="-8" y2="-52" stroke="${CR.pants}" stroke-width="15" stroke-linecap="round"/><line x1="10" y1="-4" x2="10" y2="-52" stroke="${CR.pants}" stroke-width="15" stroke-linecap="round"/><line x1="0" y1="-62" x2="0" y2="-108" stroke="#e0715f" stroke-width="32" stroke-linecap="round"/><circle cx="0" cy="-148" r="26" fill="${CR.skin}"/><path d="M -27 -146 Q -30 -178 0 -176 Q 22 -176 26 -158 Q 4 -164 -14 -154 Z" fill="${CR.hair}"/><circle cx="12" cy="-146" r="4" fill="${CR.hair}"/>`;
      const p1 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p1 > 0) b += g(card(W, H) + clip(sky + `<rect x="60" y="20" width="16" height="140" fill="#8a6a3a"/><rect x="20" y="10" width="230" height="16" rx="8" fill="#8a6a3a"/>` + at(crow(t, {}), 130, 12, 0.95, -1) + at(kid, -190, 190, 1.0) +
        `<line x1="-140" y1="-20" x2="40" y2="-20" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round"/><path d="M -120 -40 L -144 -20 L -120 0 M 20 -40 L 44 -20 L 20 0" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, 'lk1') +
        ctext(0, -212, 'とおくから ながめる', { size: 42, w: 900, fill: C.accent }) + ctext(-50, -60, 'はなれて', { size: 34, w: 900, fill: C.ochre }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p2 > 0) b += g(card(W, H) + clip(sky + at(crow(t, {}), 110, 180, 0.95, -1) + `<ellipse cx="-110" cy="150" rx="60" ry="34" fill="#e8b96a" stroke="#b9853a" stroke-width="5"/><path d="M -150 140 Q -110 110 -70 140" fill="none" stroke="#b9853a" stroke-width="5"/>` + cross(-110, 140, 0.9), 'lk2') +
        ctext(0, -212, 'えさを あげない', { size: 42, w: 900, fill: C.red }) + ctext(0, -150, 'おいかけない', { size: 42, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 });
      const p3 = prog(t, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(W, H) + clip(sky + `<rect x="130" y="-60" width="40" height="240" fill="#7a5a3a"/><circle cx="160" cy="-70" r="100" fill="#3f8f4a"/><circle cx="80" cy="-20" r="66" fill="#4a9a55"/>` +
        `<path d="M 100 -20 Q 150 20 200 -20 Q 190 10 150 14 Q 110 10 100 -20 Z" fill="#9a7438"/>` + at(crow(t, {}), 150, -16, 0.6, -1) + at(kid, -180, 190, 1.0) +
        `<path d="M -110 90 Q -30 30 -110 -30" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/>`, 'lk3') + ctext(0, -212, 'すに ちかづかない', { size: 42, w: 900, fill: C.red }), { x: PX, y: PY, o: p3 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「とり」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
