// カモの赤ちゃんは、一列で泳ぐとどんないいことがあるの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const DK = { water: '#a9d8e8', waterDk: '#7fc0d8', deep: '#8fcbe6', mom: '#9b7653', momDk: '#77583b', head: '#8b6846', baby: '#f6d860', babyDk: '#a9803f', beak: '#e8973a', bbeak: '#c9772e', grass: '#7cc06a', decoy: '#cdbb9d', decoyDk: '#a8977a' };

// ---------- カモ（上から見た絵。頭は右＝+x） ----------
function duckTop({ baby = false, wig = 0 } = {}) {
  let o;
  if (baby) {
    o = `<ellipse cx="0" cy="0" rx="54" ry="38" fill="${DK.baby}"/><ellipse cx="-10" cy="0" rx="34" ry="19" fill="${DK.babyDk}" opacity="0.75"/>` +
      `<ellipse cx="88" cy="0" rx="13" ry="9" fill="${DK.bbeak}"/><circle cx="56" cy="0" r="28" fill="${DK.baby}"/><ellipse cx="50" cy="0" rx="16" ry="11" fill="${DK.babyDk}" opacity="0.8"/>` +
      `<circle cx="68" cy="-15" r="4.5" fill="${C.ink}"/><circle cx="68" cy="15" r="4.5" fill="${C.ink}"/>`;
  } else {
    o = `<path d="M -98 -24 L -152 0 L -98 24 Z" fill="${DK.momDk}"/><ellipse cx="0" cy="0" rx="112" ry="62" fill="${DK.mom}"/>` +
      `<path d="M -66 -30 Q 6 -54 72 -24 M -66 30 Q 6 54 72 24 M -70 0 L 20 0" fill="none" stroke="${DK.momDk}" stroke-width="7" stroke-linecap="round" opacity="0.8"/>` +
      `<ellipse cx="180" cy="0" rx="27" ry="16" fill="${DK.beak}"/><circle cx="130" cy="0" r="42" fill="${DK.head}"/><path d="M 100 0 L 160 0" stroke="${DK.momDk}" stroke-width="10" stroke-linecap="round" opacity="0.6"/>` +
      `<circle cx="144" cy="-24" r="6" fill="${C.ink}"/><circle cx="144" cy="24" r="6" fill="${C.ink}"/>`;
  }
  return `<g transform="rotate(${F1(wig)})">${o}</g>`;
}
// ---------- カモ（横から見た絵。頭は右。y=0 が水面） ----------
// sw: 足のふり（-1〜1）、amp: 足の動きの大きさ
function duckSide({ baby = false, decoy = false, sw = 0, amp = 1 } = {}) {
  const a = F1(sw * 34 * amp);
  if (baby) {
    const leg = `<g transform="translate(-4 6) rotate(${a})"><line x1="0" y1="0" x2="0" y2="30" stroke="${DK.beak}" stroke-width="6" stroke-linecap="round"/><path d="M -2 28 L -22 40 L 6 40 Z" fill="${DK.beak}"/></g>`;
    return leg + `<path d="M -44 -24 L -70 -44 L -50 -8 Z" fill="${DK.babyDk}"/><ellipse cx="0" cy="-16" rx="54" ry="30" fill="${DK.baby}"/><path d="M -40 -30 Q 0 -52 30 -32 Q 0 -12 -40 -30 Z" fill="${DK.babyDk}" opacity="0.75"/>` +
      `<path d="M 66 -64 L 94 -55 L 66 -48 Z" fill="${DK.bbeak}"/><circle cx="44" cy="-58" r="27" fill="${DK.baby}"/><path d="M 22 -74 Q 44 -92 64 -76 Q 44 -78 22 -74 Z" fill="${DK.babyDk}"/><circle cx="53" cy="-62" r="4.8" fill="${C.ink}"/>`;
  }
  const body = decoy ? DK.decoy : DK.mom, dk = decoy ? DK.decoyDk : DK.momDk, hd = decoy ? DK.decoy : DK.head;
  let o = decoy ? `<line x1="0" y1="-80" x2="0" y2="-300" stroke="#8b8f94" stroke-width="10" stroke-linecap="round"/>`
    : `<g transform="translate(-10 12) rotate(${a})"><line x1="0" y1="0" x2="0" y2="48" stroke="${DK.beak}" stroke-width="9" stroke-linecap="round"/><path d="M -4 44 L -34 64 L 8 62 Z" fill="${DK.beak}"/></g>`;
  o += `<path d="M -108 -50 L -170 -94 L -120 -18 Z" fill="${dk}"/><path d="M 62 -46 Q 92 -110 96 -140 L 146 -116 Q 124 -66 116 -22 Z" fill="${body}"/><ellipse cx="0" cy="-30" rx="126" ry="56" fill="${body}"/>` +
    `<path d="M -74 -48 Q 0 -92 74 -44 Q 10 -8 -74 -48 Z" fill="${dk}" opacity="0.8"/>` +
    `<path d="M 148 -148 L 206 -134 Q 210 -124 198 -121 L 150 -122 Z" fill="${decoy ? dk : DK.beak}"/><circle cx="118" cy="-140" r="38" fill="${hd}"/>` +
    (decoy ? `<circle cx="130" cy="-148" r="6" fill="${dk}"/>` : `<circle cx="130" cy="-148" r="6.5" fill="${C.ink}"/><circle cx="132" cy="-150" r="2.2" fill="#fff"/>`);
  return o;
}
// ---------- 水（上から）。水のすじと葉っぱが左へ流れる＝カモが右へ進んでいる ----------
function pondTop(t, sp = 90) {
  let o = `<rect width="1920" height="1080" fill="${DK.water}"/>`;
  for (let i = 0; i < 30; i++) {
    const x = 2060 - ((rnd(i, 1) * 2300 + t * sp) % 2300), y = 40 + rnd(i, 2) * 1000, l = 40 + rnd(i, 3) * 70;
    o += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x + l)}" y2="${F1(y)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.32"/>`;
  }
  [[0.1, 130, 62], [0.55, 175, 46], [0.3, 950, 66], [0.8, 1000, 50]].forEach(([p, y, r], i) => {
    const x = 2200 - ((p * 2700 + t * sp) % 2700);
    o += `<g transform="translate(${F1(x)} ${y}) rotate(${i * 70})"><path d="M 0 0 L ${r} -14 A ${r} ${r} 0 1 0 ${r} 14 Z" fill="${DK.grass}"/><path d="M 0 0 L ${-r * 0.8} 0 M 0 0 L 0 ${r * 0.8} M 0 0 L 0 ${-r * 0.8}" stroke="#5aa552" stroke-width="4"/></g>`;
  });
  return o;
}
// 後ろに広がる波（上から）。(x, y) はカモのおしり側
function wakeTop(x, y, len, t, { w = 1, o = 1, hi = 0 } = {}) {
  const tan = 0.36, col = hi > 0 ? mix('#ffffff', C.yellow, hi) : '#fff';
  let out = `<path d="M ${x} ${y} L ${x - len} ${F1(y - len * tan)} M ${x} ${y} L ${x - len} ${F1(y + len * tan)}" stroke="${col}" stroke-width="${6 * w + 4 * hi}" stroke-linecap="round" opacity="${0.6 * o}" fill="none"/>`;
  const sp = 120 * w, n = Math.floor(len / sp), ph = (t * 0.75) % 1;
  for (let i = 0; i <= n; i++) {
    const d = (i + ph) * sp; if (d < 30 || d > len) continue;
    const hw = d * tan * 0.92, fo = (1 - d / len) * 0.8 * o * clamp((d - 30) / 60);
    out += `<path d="M ${F1(x - d)} ${F1(y - hw)} Q ${F1(x - d - hw * 0.5)} ${y} ${F1(x - d)} ${F1(y + hw)}" fill="none" stroke="${col}" stroke-width="${5 * w + 3 * hi}" stroke-linecap="round" opacity="${F1(fo * 100) / 100}"/>`;
  }
  return out;
}
// 水（横から）。yf(x) が水面の高さ
function waterSide(yf, t, { x0 = 0, x1 = 1920, bottom = 1080, sp = 90, drift = true } = {}) {
  let d = `M ${x0} ${bottom}`, top = '';
  for (let x = x0; x <= x1; x += 20) { const y = F1(yf(x)); d += ` L ${x} ${y}`; top += `${top ? ' L' : 'M'} ${x} ${y}`; }
  let o = `<path d="${d} L ${x1} ${bottom} Z" fill="${DK.deep}" opacity="0.8"/><path d="${top}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;
  if (drift) for (let i = 0; i < 16; i++) {
    const W = x1 - x0, x = x1 - ((rnd(i, 5) * W + t * sp) % W), y = yf(x) + 50 + rnd(i, 6) * (bottom - yf(x) - 90);
    if (y < bottom - 20) o += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(Math.min(x + 46, x1))}" y2="${F1(y)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.35"/>`;
  }
  return o;
}
// 矢印（右向きが基本。r で回す）
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${len} 0 M ${len - 30} -26 L ${len + 2} 0 L ${len - 30} 26" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 線つきの名札
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.92"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
// 親子の列（上から）。xs: 子ガモの x。ret 文字列
function family(t, mx, y, xs, { ms = 1.05, bs = 1, wake = 1, bob = true } = {}) {
  let o = '';
  if (wake > 0) {
    o += wakeTop(mx - 130 * ms, y, mx - 130 * ms + 100, t, { o: wake });
    xs.forEach((x, i) => { o += wakeTop(x - 50 * bs, y, 150, t + i * 0.3, { w: 0.5, o: wake * 0.7 }); });
  }
  xs.forEach((x, i) => { o += g(duckTop({ baby: true, wig: Math.sin(t * 6 + i * 1.7) * 4 }), { x, y: y + (bob ? Math.sin(t * 3 + i * 1.3) * 5 : 0), s: bs }); });
  o += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: mx, y, s: ms });
  return o;
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const ent = eo(prog(t, 0.3, cue(1) + 0.8)), dx = -(1 - ent) * 1750, Y = 400;
    const xs = [990, 825, 660, 495, 330].map(x => x + dx);
    out += family(t, 1280 + dx, Y, xs);
    out += kidShow('B', t, 1640, 850, { s: 0.55, start: cue(1) + 1.2, n: 0, side: 'left', look: [-7, -6], end: cue(3) - 0.2 });
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const q = 'いちれつだと どんな いいこと？';
      out += g(card(tw(q, 64, 900) + 150, 170) + ctext(0, 4, q, { size: 64, w: 900 }) + g(text(0, 0, '？', { size: 120, w: 900, fill: C.ochre }), { x: tw(q, 64, 900) / 2 + 150, y: -70 + Math.sin(t * 3) * 6 }), { x: 900, y: 660 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">カモの 赤ちゃん</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">一列</tspan>だと どんな いいこと？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(family(t, 400, 0, [130, -40, -210, -380], { wake: 0 }), { s: 0.8 }), t, t0 + 1.8, 950, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'いちれつだと どんな いいこと？', { size: 68, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'みずが あたたかく なる'], ['②', 'エサが たくさん みつかる'], ['③', 'なみに のって、らくに すすめる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1000, 50)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(g(duckTop({ baby: true, wig: Math.sin(t * 5) * 5 }), { s: 1.1 }) + g(duckTop({ baby: true, wig: Math.sin(t * 5 + 2) * 5 }), { x: -190, s: 1.1 }), t, 0.8, 1720, 250);
    out += kidShow('S', t, 1700, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 波を作るのにも力がいる
SCENES.push({
  id: 'wake',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const X = 1120, Y = 450, S = 1.35;
    const hi = win(t, cue(0) + 1.4, cue(2) - 0.2, 0.4) * (0.6 + 0.4 * Math.sin(t * 5));
    out += wakeTop(X - 130 * S, Y, 900, t, { w: 1.3, hi: Math.max(0, hi) });
    out += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: X, y: Y, s: S });
    out += tag(520, 190, 'なみが できる', 560, Y - 150, prog(t, cue(0) + 1.6, 0.4), { col: C.blueUi, size: 56 });
    out += pop(badge('なみを つくるのにも ちからを つかう', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.3, 1180, 740);
    const rO = prog(t, cue(2) + 0.3, 0.4);
    if (rO > 0) {
      const p = Math.sin(t * 5) * 12;
      out += g(arrowR(170, C.red, 22), { x: 1700 + p, y: Y, r: 180, o: rO });
      out += g(badge('すすみにくさ', { fill: C.red, size: 54 }), { x: 1560, y: Y - 150, o: rO });
    }
    return out;
  },
});

// 4. 波のどこに乗る？（横から見た図）
const RIDE = { Y0: 580, A: 30, K: Math.PI * 2 / 520, XD: 900, XM: 1440 };
const rideY = (x, t) => RIDE.Y0 + RIDE.A * clamp((RIDE.XM - 20 - x) / 160) * Math.sin(RIDE.K * (x - RIDE.XD)) + 3 * Math.sin(x * 0.045 + t * 3);
const bank = () => `<path d="M 0 1080 L 0 470 Q 200 450 250 520 Q 290 600 300 1080 Z" fill="#b89366"/><path d="M 0 500 L 0 440 Q 210 420 262 520 Q 200 470 0 500 Z" fill="${DK.grass}"/>`;
SCENES.push({
  id: 'ride',
  draw(t) {
    const { Y0, A, K, XD, XM } = RIDE;
    let out = `<rect width="1920" height="1080" fill="#eaf5f3"/>` + topBadge();
    const yf = x => rideY(x, t);
    const dO = prog(t, cue(1) - 0.2, 0.5);
    // 親ガモ
    out += g(duckSide({ sw: Math.sin(t * 5) }), { x: XM, y: yf(XM) + 4, s: 1.25 });
    // 子ガモ（後ろが高く前が低い場所）
    if (dO > 0) out += g(duckSide({ baby: true, sw: Math.sin(t * 7), amp: 0.5 }), { x: XD + Math.sin(t * 2) * 5, y: yf(XD) + 6, s: 1.45, r: 13, o: dO });
    out += waterSide(yf, t) + bank();
    out += g(badge('よこから みた ず', { fill: C.muted, size: 34 }), { x: 1740, y: 180, o: prog(t, 0.3, 0.4) });
    // 親の後ろの波
    const wO = win(t, cue(0) + 1.0, cue(1) - 0.2, 0.4);
    if (wO > 0) {
      let d = ''; for (let x = 360; x <= XM - 170; x += 20) d += `${d ? ' L' : 'M'} ${x} ${F1(yf(x))}`;
      out += g(`<path d="${d}" fill="none" stroke="${C.yellow}" stroke-width="14" stroke-linecap="round" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"/>`, { o: wO });
      out += tag(800, 330, 'おやの うしろの なみ', 770, Y0 - A - 14, wO, { col: C.blueUi, size: 52 });
    }
    // 高い・低い
    const hO = win(t, cue(1) + 1.0, cue(2) - 0.1, 0.3);
    out += tag(560, 400, 'うしろが たかい', XD - 130, Y0 - A - 6, hO, { col: C.blueUi, size: 46 });
    out += tag(1110, 760, 'まえが ひくい', XD + 130, Y0 + A + 10, hO, { col: C.blueUi, size: 46 });
    // 前へおす矢印
    const aO = prog(t, cue(1) + 0.55 * (cueE(1) - cue(1)), 0.4);
    if (aO > 0) {
      const big = prog(t, cue(3) + 0.55 * (cueE(3) - cue(3)), 0.5), p = Math.max(0, Math.sin(t * 5)) * 16;
      out += g(arrowR(150 + 70 * eo(big), C.green, 22), { x: XD - 60 + p, y: 395, o: aO });
      out += g(ctext(XD + 30, 318, 'まえへ おされる', { size: 48, w: 900, fill: '#1f8a36' }), { o: aO });
    }
    // ちょうどよい間かく
    const sO = win(t, cue(2) + 0.4, cue(3) - 0.1, 0.3);
    if (sO > 0) {
      const y = 730;
      out += g(`<path d="M ${XD} ${y} L ${XM} ${y} M ${XD} ${y - 26} L ${XD} ${y + 26} M ${XM} ${y - 26} L ${XM} ${y + 26}" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round"/>` +
        `<rect x="${(XD + XM) / 2 - 250}" y="${y - 40}" width="500" height="80" rx="18" fill="#fff"/>` + ctext((XD + XM) / 2, y + 2, 'ちょうど よい あいだ', { size: 46, w: 900, fill: C.ochre }), { o: sO });
      out += g(badge('おやの まっすぐ うしろ', { fill: C.ochre, size: 50 }), { x: 1130, y: 200, o: sO });
    }
    // 計算でわかったこと
    out += pop(badge('じぶんの なみの すすみにくさが うちけされる', { fill: C.blueUi, size: 44 }), t, cue(3) + 0.4, 1000, 200, { end: cue(4) - 0.3 });
    out += pop(badge('けいさんで わかった', { fill: C.ochre, size: 44 }), t, cueE(3) - 2.0, 1130, 760);
    out += `<g transform="translate(260 0) scale(-1 1)">${kidShow('K', t, 130, 458, { s: 0.6, start: cue(4) - 1.3, n: 0, bubble: false })}</g>`;
    out += talkBubble('K', 470, 300, 205, 372);
    return out;
  },
});

// 5. くっつきすぎると
SCENES.push({
  id: 'close',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const MX = 1300, Y = 440, MS = 1.25;
    const mv = eio(prog(t, cue(0) + 0.6, 1.6)), bx = lerp(640, 1020, mv);
    const gone = prog(t, cue(1) + 1.6, 0.6);
    out += wakeTop(MX - 130 * MS, Y, 1000, t, { w: 1.2 });
    const wob = mv >= 1 ? Math.sin(t * 13) * 7 : Math.sin(t * 6) * 4;
    out += g(duckTop({ baby: true, wig: wob }), { x: bx - (mv >= 1 ? Math.abs(Math.sin(t * 6.5)) * 10 : 0), y: Y, s: 1.5, o: 1 - gone * 0.75 });
    out += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: MX, y: Y, s: MS });
    const rO = prog(t, cue(0) + 2.4, 0.4);
    if (rO > 0) {
      out += g(arrowR(150, C.red, 22), { x: 1060 + Math.sin(t * 5) * 10, y: Y - 130, r: 180, o: rO });
      out += g(badge('くっつきすぎ', { fill: C.red, size: 54 }), { x: 620, y: 220, o: rO }) + g(badge('すすみにくい', { fill: C.red, size: 54 }), { x: 1060, y: 220, o: prog(t, cue(0) + 3.4, 0.4) });
    }
    const eO = prog(t, cue(1) + 0.6, 0.4);
    if (eO > 0) {
      out += g(`<ellipse cx="${1020}" cy="${Y}" rx="150" ry="100" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="22 16"/>`, { o: eO });
      out += pop(badge('じっけんでも、この ばしょの こガモは みられなかった', { fill: C.ink, size: 44 }), t, cue(1) + 1.0, 960, 730);
    }
    return out;
  },
});

// 6. 後ろの子にも届く？
SCENES.push({
  id: 'pass',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const MX = 1560, Y = 380, xs = [1270, 1040, 810, 580], d1 = cueE(1) - cue(1), lab = 1 - prog(t, cue(2) - 0.3, 0.4);
    // 波の力が後ろへ伝わる
    const p0 = cue(2) + 0.3, per = 2.6, on = t > p0 && t < cue(3) + 1.6;
    const px = on ? MX - 140 - (((t - p0) % per) / per) * 1200 : 1e9;
    out += wakeTop(MX - 136, Y, 1300, t, { w: 1.1 });
    xs.forEach((x, i) => { out += wakeTop(x - 62, Y, 170, t + i * 0.3, { w: 0.55, o: 0.7 }); });
    if (on) out += `<ellipse cx="${F1(px)}" cy="${Y}" rx="36" ry="120" fill="none" stroke="${C.yellow}" stroke-width="14" opacity="${F1(clamp((px - 380) / 200) * 100) / 100}"/>`;
    xs.forEach((x, i) => {
      const near = on ? Math.max(0, 1 - Math.abs(px - x) / 110) : 0;
      out += g(duckTop({ baby: true, wig: Math.sin(t * 6 + i * 1.7) * 4 }), { x: x + near * 14, y: Y + Math.sin(t * 3 + i * 1.3) * 4, s: 1.25 * (1 + near * 0.1) });
      out += pop(`<circle r="34" fill="${C.accent}"/>` + text(0, 3, String(i + 1), { size: 44, w: 900, fill: '#fff' }), t, 0.5 + i * 0.25, x, Y - 110);
    });
    out += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: MX, y: Y, s: 1.1 });
    out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 695, y: 620 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.6, cue(1) + 0.2, 0.3) });
    // 1・2番目：前へおされる
    const a1 = prog(t, cue(1) + 0.15 * d1, 0.4) * lab, a0 = prog(t, cue(1) - 0.2, 0.4) * lab, p = Math.max(0, Math.sin(t * 5)) * 12;
    out += g(arrowR(90, C.green, 18), { x: xs[0] - 40 + p, y: Y + 100, o: a0 }) + g(arrowR(90, C.green, 18), { x: xs[1] - 40 + p, y: Y + 100, o: a1 });
    out += g(ctext((xs[0] + xs[1]) / 2 + 10, Y + 190, 'まえへ おされる', { size: 46, w: 900, fill: '#1f8a36' }), { o: a1 });
    // 3番目より後ろ：ほぼゼロ
    const zO = prog(t, cue(1) + 0.5 * d1, 0.4) * lab;
    if (zO > 0) out += g(`<path d="M ${xs[3] - 90} ${Y + 110} L ${xs[3] - 90} ${Y + 130} L ${xs[2] + 90} ${Y + 130} L ${xs[2] + 90} ${Y + 110}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="${(xs[2] + xs[3]) / 2 - 365}" y="${Y + 150}" width="620" height="80" rx="18" fill="#fff" opacity="0.92"/>` + ctext((xs[2] + xs[3]) / 2 - 55, Y + 192, 'なみの すすみにくさ ほぼ ゼロ', { size: 40, w: 900, fill: C.blueUi }), { o: zO });
    out += pop(badge('なみの ちからを つぎの こへ うけわたす', { fill: C.ochre, size: 48 }), t, cue(2) + 0.6, 860, 750);
    out += kidShow('S', t, 1740, 850, { s: 0.5, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. 本物の子ガモで測ると（流れのある水路）
SCENES.push({
  id: 'flume',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const Y0 = 600, X0 = 160, X1 = 1760, B = 820, DX = 1430;
    const yf = x => Y0 + 4 * Math.sin(x * 0.04 + t * 3);
    const four = prog(t, cue(3) - 0.2, 0.5), xs = [1060, 830, 600, 370];
    const dO = prog(t, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.5), kO = prog(t, cue(1) + 0.2, 0.5);
    // 水路
    out += `<rect x="${X0}" y="380" width="${X1 - X0}" height="${B - 380}" fill="#f2f7f8"/>`;
    if (kO > 0) out += g(duckSide({ decoy: true }), { x: DX, y: Y0 + 4, s: 1.15, o: kO });
    xs.forEach((x, i) => {
      const o = i === 0 ? dO : four;
      if (o > 0) out += g(duckSide({ baby: true, sw: Math.sin(t * 8 + i), amp: i === 0 ? lerp(1, 0.85, four) : 0.85 - i * 0.17 }), { x: x + Math.sin(t * 2 + i) * 4, y: yf(x) + 6, s: 1.3, o });
    });
    out += waterSide(yf, t, { x0: X0, x1: X1, bottom: B, sp: 140 });
    out += `<path d="M ${X0} 380 L ${X0} ${B} L ${X1} ${B} L ${X1} 380" fill="none" stroke="${C.housing}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>`;
    // 流れの矢印
    [0, 1, 2].forEach(i => { const x = 1650 - ((t * 140 + i * 480) % 1400); out += g(arrowR(70, '#fff', 12), { x, y: 760, r: 180, o: 0.8 * clamp((x - 260) / 100) * clamp((1700 - x) / 100) }); });
    out += pop(badge('フランク・フィッシュさんの じっけん', { fill: C.accent, size: 42 }), t, cue(1) + 0.2, 1360, 170, { end: cue(2) - 0.2 });
    out += tag(1690, 320, 'おとり', DX + 60, Y0 - 130, win(t, cue(1) + 0.5, 1e9, 0.4) * kO, { col: C.ochre, size: 50 });
    out += tag(520, 300, 'マガモの ひな', xs[0] - 10, Y0 - 100, win(t, cue(1) + 0.5 * (cueE(1) - cue(1)) + 0.4, cue(2) - 0.2, 0.3), { col: C.ink, size: 46 });
    out += pop(badge('ながれの ある すいろ', { fill: C.blueUi, size: 38 }), t, cue(1) + 0.8, 400, 770, { end: cue(3) - 0.2 });
    // くらべる棒
    const cO = win(t, cue(2) + 0.3, 1e9, 0.4);
    if (cO > 0) {
      const k = eo(prog(t, cue(2) + 1.6, 1.2)), L = 420;
      let c = card(1000, 240);
      c += text(-460, -62, 'ひとりで およぐ', { size: 38, w: 900, anchor: 'start' }) + `<rect x="-40" y="-86" width="${L}" height="48" rx="12" fill="${C.muted}"/>`;
      c += text(-460, 18, 'おとりの すぐ うしろ', { size: 38, w: 900, anchor: 'start', fill: '#1f8a36' }) + `<rect x="-40" y="-6" width="${F1(L * (1 - 0.377 * k))}" height="48" rx="12" fill="${C.green}"/>`;
      c += g(text(-460, 88, 'つかう エネルギー：うまれて 3かの ひなで 37.7％ すくない', { size: 31, w: 700, anchor: 'start' }), { o: prog(t, cue(2) + 2.8, 0.4) });
      out += g(c, { x: 880, y: 226, o: cO });
    }
    // 後ろほど得
    const fO = prog(t, cue(3) + 0.45 * (cueE(3) - cue(3)), 0.4);
    out += tag(520, 430, 'うしろの ひなほど とく', xs[3] + 20, Y0 - 100, prog(t, cue(3) + 1.0, 0.4), { col: '#1f8a36', size: 46 });
    if (fO > 0) {
      out += g(`<circle cx="${xs[3]}" cy="${Y0 + 50}" r="52" fill="none" stroke="${C.yellow}" stroke-width="8"/><circle cx="${xs[2]}" cy="${Y0 + 50}" r="52" fill="none" stroke="${C.yellow}" stroke-width="8"/>`, { o: fO * (0.6 + 0.4 * Math.sin(t * 5)) });
      out += g(badge('あしで みずを かく うごきが ちいさい', { fill: C.ochre, size: 40 }), { x: 720, y: 760, o: fO });
    }
    return out;
  },
});

// 8. わかっていないこと
SCENES.push({
  id: 'limits',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const wl = (w) => `<rect x="${-w / 2}" y="40" width="${w}" height="110" rx="0" fill="${DK.deep}" opacity="0.8"/><line x1="${-w / 2}" y1="40" x2="${w / 2}" y2="40" stroke="#fff" stroke-width="6"/>`;
    // 計算の形
    let a = card(780, 470) + ctext(0, -180, 'けいさんの かたち', { size: 46, w: 900, fill: C.blueUi });
    a += `<ellipse cx="170" cy="30" rx="130" ry="50" fill="#b9c4cc"/><ellipse cx="-70" cy="36" rx="58" ry="26" fill="#cfd8de"/><ellipse cx="-230" cy="36" rx="58" ry="26" fill="#cfd8de"/>` + wl(700);
    a += ctext(0, 196, 'なめらかな だえん', { size: 42, w: 900 });
    out += pop(a, t, cue(0) + 0.3, 500, 440);
    // 本物
    const d0 = cueE(0) - cue(0);
    let b = card(780, 470) + ctext(0, -180, 'ほんものの カモ', { size: 46, w: 900, fill: DK.momDk });
    b += g(duckSide({ sw: Math.sin(t * 6) }), { x: 150, y: 44, s: 0.85 }) + g(duckSide({ baby: true, sw: Math.sin(t * 9) }), { x: -90, y: 46, s: 0.95 }) + g(duckSide({ baby: true, sw: Math.sin(t * 9 + 2) }), { x: -240, y: 46, s: 0.95 }) + wl(700);
    b += ctext(0, 196, 'はねや あしが うごく', { size: 42, w: 900 });
    out += pop(b, t, cue(0) + 0.35 * d0, 1420, 440);
    out += pop(text(0, 0, '≠', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.35 * d0 + 0.5, 960, 440);
    out += pop(badge('うごきを はぶいて けいさんした', { fill: C.blueUi, size: 42 }), t, cue(0) + 0.6 * d0, 960, 760, { end: cue(1) - 0.1 });
    out += pop(badge('いちれつに なる りゆうは、これだけとは きまって いない', { fill: C.ink, size: 44 }), t, cue(1) + 0.4, 960, 760);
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
      const CX = 960, CY = 300, NX = -470, L1 = 'なみに のって、らくに すすめる', sz = fit(L1, 860, 60, 900);
      let a = pop(card(1120, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const fo = prog(t, 1.8, 0.5);
      if (fo > 0) a += g(`<rect x="-640" y="-150" width="1280" height="300" rx="40" fill="${DK.water}"/><clipPath id="lkc"><rect x="-640" y="-150" width="1280" height="300" rx="40"/></clipPath><g clip-path="url(#lkc)">` + family(t, 400, 0, [140, -30, -200, -370], { ms: 0.95, bs: 0.95 }) + `</g>`, { x: 960, y: 610, o: fo });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'むねの まえと、しっぽの うしろの すいめんを みる', C.ink],
        [dot(C.accent), 'れつが まがると、なみは どう かわる？', C.ink],
        [warn, 'ちかづかずに、とおくから みるだけ', C.red],
        [dot(C.ochre), 'おやに いちばん ちかいのは なんばんめ？', C.ink],
        [warn, 'いけの ふちに ちかづきすぎない。おとなと いっしょに', C.red],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 44, 900)));
      items.forEach(([icn, s, col], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 110, 330 + i * 104); });
      const PX = 1560, PY = 500, W = 560, H = 520, cd = (f = DK.water) => card(W, H, { fill: f }), clip = s => `<clipPath id="lkp"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#lkp)">${s}</g>`;
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) { const pu = 5 * Math.sin(t * 4), yf = x => 40 + 12 * Math.sin((x + 30) * 0.03) + 2 * Math.sin(x * 0.05 + t * 3);
        b += g(cd('#eaf5f3') + clip(g(duckSide({ baby: true, sw: Math.sin(t * 7), amp: 0.6 }), { x: 0, y: 44, s: 1.5 }) + waterSide(yf, t, { x0: -280, x1: 280, bottom: 260, drift: false })) +
          `<circle cx="150" cy="30" r="${F1(50 + pu)}" fill="none" stroke="${C.red}" stroke-width="8"/><circle cx="-140" cy="30" r="${F1(50 - pu)}" fill="none" stroke="${C.red}" stroke-width="8"/>` + ctext(150, -60, 'まえ', { size: 40, w: 900, fill: C.red }) + ctext(-140, -60, 'うしろ', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { // 曲がる列（円にそって進む。頭は接線の向き）
        const R = 250, cx = -20, cy = 250; let s = '';
        const w0 = t * 0.12;
        [0, 1, 2, 3].forEach(i => { const th = -Math.PI / 2 + 0.6 - [0, 0.6, 1.06, 1.52][i] + Math.sin(w0) * 0.05, x = cx + R * Math.cos(th), y = cy + R * Math.sin(th), deg = th * 180 / Math.PI + 90;
          s += g(i === 0 ? duckTop({}) : duckTop({ baby: true, wig: Math.sin(t * 6 + i) * 4 }), { x, y, r: deg, s: i === 0 ? 0.62 : 0.8 }); });
        let arc = ''; for (let k = 0; k < 4; k++) { const th = -Math.PI / 2 - 1.2 - k * 0.14; arc += `<circle cx="${F1(cx + R * Math.cos(th))}" cy="${F1(cy + R * Math.sin(th))}" r="${10 - k * 2}" fill="#fff" opacity="0.7"/>`; }
        b += g(cd() + clip(arc + s) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: -10, y: 170 + Math.sin(t * 3) * 6 }), { x: PX, y: PY, o: p2 }); }
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) { // 遠くから見る
        let s = cd('#eaf5f3') + clip(`<rect x="-280" y="-80" width="330" height="340" fill="${DK.water}"/><path d="M 50 -80 Q 90 60 60 260 L 280 260 L 280 -80 Z" fill="${DK.grass}"/>` +
          g(family(t, 60, 0, [-90, -190], { ms: 0.5, bs: 0.55, wake: 0 }), { x: -150, y: 60, s: 0.8 }) +
          `<g transform="translate(205 235) scale(0.42)">${sister(t, { pose: 'pointL', eyes: 'open', mouth: 'smile', look: [-8, -2] })}</g>` +
          `<path d="M 80 40 L 130 40 M 96 22 L 78 40 L 96 58 M 114 22 L 132 40 L 114 58" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);
        s += ctext(0, -200, 'とおくから みる', { size: 44, w: 900, fill: C.red });
        b += g(s, { x: PX, y: PY, o: p3 }); }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「カモ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
