// ---------- ばね の道具 ----------
const SK = { front: '#4f8fd0', back: '#2f5f96', red: '#e8412c', redDk: '#a52a18', skin: '#ffd9b8', skinDk: '#e2a273', sleeve: '#6fb08a', org: '#f08a24', bg: '#eef4fb', floor: '#d9e4f0', iron: '#8e99a6', ironDk: '#5d6875' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
// 白いふちの矢印
const arrowW = (x1, y1, x2, y2, col, w = 14) => arrow2(x1, y1, x2, y2 + Math.sign(y2 - y1) * 4, '#fff', w + 8) + arrow2(x1, y1, x2, y2, col, w);
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="10" fill="${col}" stroke="#fff" stroke-width="3"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const qmark = (x, y, sz, r, o) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y, r, o });
// ---- ばね（げんてん＝つるした ときの いちばん したの まき）----
// L: ぜんたいの ながさ。u: 1＝のびたまま … 0＝ぜんぶ ちぢんだ（うえから u より うえの まきが かたまりに なる）。fall: ぶつかった あとに おちた ぶん
const SN = 22, SC0 = 9;
function coilYs(L, u = 1, fall = 0, N = SN, c0 = SC0) {
  const A = Math.max(0, L - c0 * (N - 1)), yAt = xi => -(c0 * xi * (N - 1) + A * xi * xi), ys = [];
  for (let i = 0; i < N; i++) { const xi = i / (N - 1); ys.push((xi <= u ? yAt(xi) : yAt(u) - (xi - u) * (N - 1) * c0) + fall); }
  return ys;
}
// おちはじめてからの じかん（0〜1）→ u。ばね ぜんたいの まんなかが ふつうに おちる ように きめる
const uOf = tau => { const x = clamp(1 - tau * tau); return 0.5 - Math.sin(Math.asin(1 - 2 * x) / 3); };
const frontY = (L, u, N = SN, c0 = SC0) => -(c0 * u * (N - 1) + Math.max(0, L - c0 * (N - 1)) * u * u);
const comY = (L, u, fall = 0, N = SN, c0 = SC0) => coilYs(L, u, fall, N, c0).reduce((a, b) => a + b, 0) / N;
function slinky(L, { u = 1, fall = 0, R = 90, N = SN, c0 = SC0, hl = true, sw = 7 } = {}) {
  const ys = coilYs(L, u, fall, N, c0), ry = R * 0.24; let b = '', f = '';
  for (let i = N - 1; i >= 0; i--) { const y = F1(ys[i]), red = hl && i === 0;
    b += `<path d="M ${-R} ${y} A ${R} ${F1(ry)} 0 0 1 ${R} ${y}" stroke="${red ? SK.redDk : SK.back}"/>`;
    f += `<path d="M ${-R} ${y} A ${R} ${F1(ry)} 0 0 0 ${R} ${y}" stroke="${red ? SK.red : SK.front}"/>`; }
  return `<g fill="none" stroke-width="${sw}" stroke-linecap="round">${b}${f}</g>`;
}
// て（げんてん＝つまんで いる ところ）。open: 0 にぎる → 1 ひらいて うえへ
const hand = (open = 0) => `<g transform="translate(0 ${F1(-open * 46)})"><rect x="-40" y="-330" width="80" height="250" fill="${SK.sleeve}"/><rect x="-46" y="-104" width="92" height="26" rx="10" fill="${mix(SK.sleeve, '#000', 0.2)}"/>` +
  `<rect x="${F1(-52 - open * 14)}" y="-84" width="${F1(104 + open * 28)}" height="${F1(92 - open * 18)}" rx="34" fill="${SK.skin}" stroke="${SK.skinDk}" stroke-width="7"/>` +
  [-22, 0, 22].map(x => `<line x1="${F1(x * (1 + open * 0.5))}" y1="${F1(-28 - open * 10)}" x2="${F1(x * (1 + open * 0.5))}" y2="${F1(2 - open * 22)}" stroke="${SK.skinDk}" stroke-width="6" stroke-linecap="round"/>`).join('') + '</g>';
const dashLine = (x1, x2, y, col = C.red, o = 1) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#fff" stroke-width="10" opacity="${o}"/><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="6" stroke-dasharray="18 12" opacity="${o}"/>`;
const bgRoom = (floorY = 810) => `<rect width="1920" height="1080" fill="${SK.bg}"/><rect y="${floorY}" width="1920" height="${1080 - floorY}" fill="${SK.floor}"/>`;
// ぶつかった あとの おちかた（ゆかで とまる）
const fallOf = (dt, max) => dt <= 0 ? 0 : Math.min(max, 70 * dt + 260 * dt * dt);
// ---- いちばん したの まきを おおきく みる まど（げんてん＝まどの まんなか。600×600）----
function zoomPanel(t, { up = 0, down = 0, eq = 0, upLab = '', downLab = '', eqLab = '', sub = '', think = 0 } = {}) {
  const X = -150, R = 115, ry = 30;
  let s = card(600, 600, { fill: '#fff' });
  const coil = (y, red, o = 1) => `<g opacity="${o}"><path d="M ${X - R} ${y} A ${R} ${ry} 0 0 1 ${X + R} ${y}" stroke="${red ? SK.redDk : SK.back}"/><path d="M ${X - R} ${y} A ${R} ${ry} 0 0 0 ${X + R} ${y}" stroke="${red ? SK.red : SK.front}"/></g>`;
  s += `<g fill="none" stroke-width="13" stroke-linecap="round">${coil(-150, false, 0.35)}${coil(-96, false, 0.7)}${coil(-46, false)}${coil(0, true)}</g>`;
  if (up > 0) s += g(arrowW(X - 44, -6, X - 44, -190, SK.org, 16), { o: up }) + g(ctext(0, -250, upLab, { size: fit(upLab, 540, 40, 900), w: 900, fill: SK.org }), { o: up });
  if (down > 0) s += g(arrowW(X + 44, 34, X + 44, 200, C.blue, 16), { o: down }) + g(ctext(0, 252, downLab, { size: fit(downLab, 540, 40, 900), w: 900, fill: C.blue }), { o: down });
  if (eq > 0) s += g(g(badge(eqLab, { fill: C.accent, size: 44, pad: 30 }), { x: 140, y: -20 }) + ctext(140, 70, sub, { size: fit(sub, 300, 40, 900), w: 900, fill: C.ink }), { o: eq });
  if (think > 0) s += qmark(140, -20 + Math.sin(t * 3) * 6, 130, 0, think);
  return s;
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c2 = cue(2), c3 = cue(3), X = 960, TAB = 790;
    let out = bgRoom(800) + topBadge();
    // のびちぢみ → つるす
    const lift = eo(prog(t, c2 + 0.2, 1.6));
    const bounce = 189 + 210 * (0.5 - 0.5 * Math.cos(Math.max(0, t - 0.6) * 3.4)) * prog(t, 0.6, 0.8);
    const L = lerp(bounce, 430, lift), yBot = lerp(TAB - 12, 620, lift);
    out += g(slinky(L, { R: 120 }), { x: X, y: yBot }) + g(hand(0), { x: X, y: yBot - L - 4 });
    out += pop(badge('スリンキー', { fill: C.accent, size: 56, pad: 44 }), t, mid(0, 0.55), 1420, 330, { end: c2 - 0.2 });
    out += kidShow('B', t, 250, 832, { s: 0.6, start: cue(1) - 1.2, n: 0, look: [6, -4], side: 'right', end: c3 - 0.3 });
    // たてに つるす
    const a1 = win(t, c2 + 1.6, c3 - 0.1, 0.3);
    if (a1 > 0) out += g(arrow2(1150, 210, 1150, 610, C.ochre, 9) + arrow2(1150, 610, 1150, 210, C.ochre, 9) + ctext(1350, 410, 'ながーく のびる', { size: 46, w: 900, fill: C.ochre }), { o: a1 });
    // どうなる？
    const q = prog(t, c3 + 0.1, 0.4);
    if (q > 0) {
      out += tag(X + 62, 190 - 50, 1420, 150, 'てを はなすと…', prog(t, c3 + 0.3, 0.3), { col: C.accent });
      const rk = prog(t, mid(3, 0.45), 0.4);
      out += g(`<ellipse rx="162" ry="62" fill="none" stroke="#fff" stroke-width="16"/><ellipse rx="162" ry="62" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: X, y: 620, o: rk, s: Math.max(back(rk), 0.001) });
      out += tag(X + 162, 620, 1500, 540, 'いちばん したの はし', prog(t, mid(3, 0.5), 0.3), { col: C.red });
      out += qmark(640, 600 + Math.sin(t * 3) * 6, 150, -8, prog(t, mid(3, 0.7), 0.3));
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.accent}">ばね</tspan>を おとすと、</text>`, { x: 960, y: 330, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.red}">したの はし</tspan>は どうなる？</text>`, { x: 960, y: 510, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(slinky(200, { R: 70, N: 16, sw: 6 }), t, t0 + 1.8, 960, 850, { s: 1 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'てを はなすと、したの はしは？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'すこしの あいだ、くうちゅうで とまって いる'], ['②', 'うえも したも、いっしょに おちる'], ['③', 'したの はしが、うえへ もどって くる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(`<circle r="130" fill="${SK.bg}"/>` + g(slinky(190, { R: 46, N: 14, sw: 5 }), { y: 96 }), t, cue(0) + 0.6, 1680, 290);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ゆっくり さいせいで みる
SCENES.push({
  id: 'slow',
  draw(t) {
    const X = 760, YB = 620, L = 430, FL = 810;
    const r0 = cue(0) + 1.3, hT = mid(3, 0.55), tau = clamp((t - r0) / (hT - r0)), u = uOf(tau);
    const fall = fallOf(t - hT, FL - 8 - YB);
    let out = bgRoom(FL) + topBadge();
    out += pop(`<rect x="-250" y="-44" width="500" height="88" rx="44" fill="${C.ink}"/><path d="M -205 -20 L -175 0 L -205 20 Z M -172 -20 L -142 0 L -172 20 Z" fill="${C.yellow}"/>` + ctext(30, 2, 'ゆっくり さいせい', { size: 44, w: 900, fill: '#fff' }), t, 0.3, 1330, 120);
    out += dashLine(520, 1040, YB, C.red, prog(t, 0.6, 0.4));
    out += g(ctext(360, YB, 'はじめの たかさ', { size: 38, w: 900, fill: C.red }), { o: prog(t, 0.8, 0.4) });
    out += g(hand(eo(prog(t, r0, 0.4))), { x: X, y: YB - L - 4 });
    out += g(slinky(L, { u, fall, R: 120 }), { x: X, y: YB });
    const fy = YB + frontY(L, u) + fall;
    out += tag(X + 126, Math.min(fy - 20, YB - 40), 1330, 290, 'うえの まきは おちる', win(t, r0 + 0.6, cue(1) - 0.2, 0.3), { col: C.blueUi });
    if (t > r0 && t < cue(1)) out += g(arrow2(X - 190, fy - 90, X - 190, fy - 10, C.blueUi, 12), { o: win(t, r0 + 0.3, cue(1) - 0.1, 0.3) });
    const s1 = win(t, cue(1) + 0.4, hT - 0.2, 0.3);
    out += tag(X + 126, YB, 1330, 420, 'したの まきは そのまま', s1, { col: C.red });
    const hit = win(t, hT - 0.05, hT + 0.9, 0.2);
    if (hit > 0) { const k = prog(t, hT, 0.5);
      for (let i = 0; i < 8; i++) { const a = Math.PI * (0.1 + i / 7 * 0.8) + Math.PI, r1 = 150 + k * 30, r2 = 190 + k * 60;
        out += `<line x1="${F1(X + Math.cos(a) * r1)}" y1="${F1(YB - 40 + Math.sin(a) * r1 * 0.6)}" x2="${F1(X + Math.cos(a) * r2)}" y2="${F1(YB - 40 + Math.sin(a) * r2 * 0.6)}" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round" opacity="${hit}"/>`; }
      out += g(ctext(0, 0, 'こつん', { size: 54, w: 900, fill: C.ochre }), { x: X - 290, y: YB - 130, o: hit, r: -8 }); }
    out += pop(badge('やっと したも おちる', { fill: C.redUi, size: 46, pad: 38 }), t, hT + 0.5, 1330, 400);
    out += kidShow('K', t, 1760, 850, { s: 0.62, start: cue(2) - 1.2, n: 0, side: 'left' });
    return out;
  },
});

// 4. はなす まえ：したの まきは つりあって いる
SCENES.push({
  id: 'balance',
  draw(t) {
    const X = 1290, YB = 660, L = 450, PX = 600, PY = 470;
    let out = bgRoom(820) + topBadge();
    out += pop(badge('てを はなす まえ', { fill: C.accent, size: 48, pad: 40 }), t, mid(0, 0.55), 900, 100);
    out += g(slinky(L, { R: 110 }), { x: X, y: YB }) + g(hand(0), { x: X, y: YB - L - 4 });
    const z = eo(prog(t, cue(1) - 0.7, 0.7));
    if (z > 0) {
      out += g(`<path d="M ${X - 130} ${YB - 14} L ${PX + 300} ${PY - 300} L ${PX + 300} ${PY + 300} L ${X - 130} ${YB + 34} Z" fill="${C.ochre}" opacity="0.2"/><rect x="${X - 130}" y="${YB - 36}" width="260" height="76" rx="12" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { o: z });
      out += g(zoomPanel(t, { down: prog(t, cue(1) + 0.5, 0.4), up: prog(t, cue(2) + 0.5, 0.4), eq: prog(t, mid(3, 0.3), 0.4), downLab: 'ちきゅうが したへ ひっぱる', upLab: 'うえの まきが ひきあげる', eqLab: 'つりあう', sub: 'だから とまる' }), { x: PX, y: PY, o: z, s: lerp(0.6, 1, z) });
    }
    const h = prog(t, cue(4) + 0.3, 0.3);
    if (h > 0) {
      const pulse = 1 + Math.sin(t * 5) * 0.05;
      out += g(`<circle r="92" fill="none" stroke="#fff" stroke-width="16"/><circle r="92" fill="none" stroke="${C.accent}" stroke-width="9"/>`, { x: X, y: YB - L - 44, o: h, s: pulse });
      out += tag(X + 92, YB - L - 44, 1640, 130, 'さわるのは ここ', h, { col: C.accent, size: 40 });
      const b = prog(t, mid(4, 0.4), 0.4);
      out += g(arrow2(1470, 240, 1470, 650, C.ochre, 9) + arrow2(1470, 650, 1470, 240, C.ochre, 9) + ctext(1620, 445, 'とおく', { size: 50, w: 900, fill: C.ochre }) + ctext(1640, 510, 'はなれて いる', { size: 36, w: 900, fill: C.ochre }), { o: b });
    }
    return out;
  },
});

// 5. うえから じゅんに ちぢむ。しらせが とどくまで したは うごかない
SCENES.push({
  id: 'front',
  draw(t) {
    const X = 800, YB = 640, L = 440, PX = 1480, PY = 460, D = sceneDur(NOW.i);
    const r0 = cue(0) + 0.9, tau = 0.6 * prog(t, r0, D - r0 - 0.4), u = uOf(tau), fy = YB + frontY(L, u);
    let out = bgRoom(820) + topBadge();
    out += dashLine(620, 980, YB, C.red, 0.9);
    out += g(hand(eo(prog(t, r0, 0.4))), { x: X, y: YB - L - 4 });
    out += g(slinky(L, { u, R: 110 }), { x: X, y: YB });
    // ひっぱる ちから（さかいめより したに だけ のこる）
    const fo = prog(t, cue(1) - 0.3, 0.4);
    if (fo > 0) {
      const ax = X + 165; let a = '';
      for (let y = YB - 10; y > YB - L + 40; y -= 74) { const alive = y - 60 > fy + 6; a += g(arrow2(ax, y, ax, y - 58, alive ? SK.org : '#b9c2cc', 11), { o: alive ? 1 : 0.45 }); }
      out += g(a, { o: fo });
      out += g(ctext(ax + 10, YB + 50, 'ひっぱる ちから', { size: 34, w: 900, fill: SK.org }), { o: fo });
      out += tag(ax + 16, Math.max(YB - L + 60, fy - 70), 1260, 150, 'うえから じゅんに なくなる', win(t, cue(1) + 0.8, cue(2) - 0.2, 0.3), { col: C.muted, size: 40 });
    }
    // しらせ
    const no = win(t, cue(2) + 0.2, cue(3) - 0.1, 0.3);
    if (no > 0) {
      const lab = 'てが はなれたよ！', w = tw(lab, 38, 900) + 60, bx = X - 150 - w / 2;
      out += g(`<path d="M ${bx + w / 2 - 6} ${fy - 18} L ${X - 116} ${fy} L ${bx + w / 2 - 6} ${fy + 18} Z" fill="${C.yellow}"/><rect x="${bx - w / 2}" y="${fy - 38}" width="${w}" height="76" rx="38" fill="${C.yellow}"/>` + ctext(bx, fy + 2, lab, { size: 38, w: 900, fill: C.ink }), { o: no });
      out += g(ctext(bx, fy - 68, 'しらせ', { size: 34, w: 900, fill: C.ochre }), { o: no });
      out += g(arrow2(bx, fy + 50, bx, fy + 120, C.ochre, 9), { o: no });
    }
    const z = eo(prog(t, cue(2) + 0.6, 0.6));
    if (z > 0) {
      const k3 = prog(t, cue(3) + 0.4, 0.4);
      out += g(`<path d="M ${X + 130} ${YB - 14} L ${PX - 300} ${PY - 300} L ${PX - 300} ${PY + 300} L ${X + 130} ${YB + 34} Z" fill="${C.ochre}" opacity="0.2"/>`, { o: z });
      out += g(zoomPanel(t, { think: (1 - k3) * prog(t, cue(2) + 1.2, 0.3), up: k3, down: k3, eq: prog(t, mid(3, 0.55), 0.4), upLab: 'ひきあげる ちからは もとのまま', downLab: 'ちきゅうが したへ ひっぱる', eqLab: 'つりあう', sub: 'だから うごかない' }), { x: PX, y: PY, o: z, s: lerp(0.6, 1, z) });
      out += g(ctext(PX, PY - 250, 'しらせが まだ とどかない', { size: 40, w: 900, fill: C.ochre }), { o: z * (1 - k3) * prog(t, cue(2) + 1.2, 0.3) });
    }
    out += kidShow('S', t, 150, 850, { s: 0.55, start: cue(4) - 1.2, n: 0, side: 'right', size: 40 });
    return out;
  },
});

// 6. とまって みえるのは やく 0.3びょう。まんなかは おちて いる
SCENES.push({
  id: 'time',
  draw(t) {
    let out = bgRoom(820) + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('シドニーだいがくの 2人', { fill: C.accent, size: 44, pad: 38 }), t, cue(0) + 0.3, 1000, 110);
      // カメラ
      a += pop(`<rect x="-90" y="-60" width="180" height="120" rx="20" fill="${C.ink}"/><rect x="-60" y="-84" width="60" height="30" rx="8" fill="${C.ink}"/><circle r="42" fill="#3b5d78" stroke="#fff" stroke-width="8"/><circle cx="-12" cy="-12" r="10" fill="#fff" opacity="0.7"/><circle cx="66" cy="-36" r="8" fill="${C.red}"/>`, t, cue(0) + 0.8, 190, 420);
      a += pop(ctext(0, 0, '1びょうに', { size: 40, w: 900, fill: C.ink }) + ctext(0, 62, '300コマ', { size: 62, w: 900, fill: C.red }), t, mid(0, 0.4), 190, 560);
      // コマ
      const FW = 220, FH = 380, n = 6, x0 = 480, YT = 250, Lm = 250;
      for (let i = 0; i < n; i++) {
        const tau = i / (n - 1) * 1.12, u = uOf(Math.min(1, tau)), fall = tau > 1 ? 34 : 0, x = x0 + i * (FW + 16);
        a += pop(`<rect x="${-FW / 2}" y="0" width="${FW}" height="${FH}" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` + g(slinky(Lm, { u, fall, R: 56, N: 14, c0: 7, sw: 5 }), { y: 30 + Lm }), t, mid(0, 0.5) + i * 0.3, x, YT);
      }
      const lo = prog(t, cue(1) - 0.2, 0.4);
      a += dashLine(x0 - FW / 2 - 10, x0 + (n - 1) * (FW + 16) + FW / 2 + 10, YT + 30 + Lm, C.red, lo);
      const bo = prog(t, cue(1) + 0.5, 0.4), xa = x0 - FW / 2, xb = x0 + (n - 2) * (FW + 16) + FW / 2;
      a += g(`<path d="M ${xa} ${YT + FH + 20} v 22 H ${xb} v -22" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: bo });
      a += pop(ctext(0, 0, 'したの はしが とまるのは', { size: 40, w: 900, fill: C.ink }), t, cue(1) + 0.6, (xa + xb) / 2 - 240, YT + FH + 100);
      a += pop(ctext(0, 0, 'やく 0.3びょう', { size: 76, w: 900, fill: C.red }), t, mid(1, 0.55), (xa + xb) / 2 + 330, YT + FH + 96);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const X = 700, YB = 600, L = 420, BX = 1180, FL = 820;
      const r0 = cue(2) + 1.2, dd = Math.max(3.2, (cueE(2) - cue(2)) * 0.62), tau = clamp((t - r0) / dd), u = uOf(tau), fall = fallOf((t - r0 - dd) * 0.8, FL - 8 - YB);
      const cy0 = YB + comY(L, 1), cy = YB + comY(L, u, fall);
      let b = pop(badge('まんなかは ずっと おちて いる', { fill: C.accent, size: 46, pad: 40 }), t, cue(2) + 0.2, 1280, 110);
      b += dashLine(500, 900, YB, C.red, 0.9);
      b += g(hand(eo(prog(t, r0, 0.4))), { x: X, y: YB - L - 4 }) + g(slinky(L, { u, fall, R: 110 }), { x: X, y: YB });
      b += `<line x1="${X}" y1="${F1(cy)}" x2="${BX}" y2="${F1(cy)}" stroke="${C.green}" stroke-width="6" stroke-dasharray="6 12" stroke-linecap="round"/>`;
      b += `<circle cx="${X}" cy="${F1(cy)}" r="20" fill="${C.green}" stroke="#fff" stroke-width="6"/>`;
      b += `<circle cx="${BX}" cy="${F1(cy)}" r="46" fill="${C.yellow}" stroke="${C.ochre}" stroke-width="7"/><circle cx="${BX - 14}" cy="${F1(cy - 14)}" r="12" fill="#fff" opacity="0.7"/>`;
      b += g(ctext(BX, cy0 - 90, 'ふつうの もの', { size: 40, w: 900, fill: C.ochre }), { o: 1 - prog(t, r0 + 0.2, 0.4) });
      b += tag(X - 20, cy, 330, 330, 'まんなか', 1, { col: C.green });
      b += pop(ctext(0, 0, 'おなじ ように', { size: 50, w: 900, fill: C.green }) + ctext(0, 70, 'おちる', { size: 50, w: 900, fill: C.green }), t, r0 + 0.6, 1560, 400);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. てつの ぼうでも おなじ。でも いっしゅん
SCENES.push({
  id: 'bar',
  draw(t) {
    const BX = 600, SX = 1600, YT = 200, BL = 400, FL = 820;
    let out = bgRoom(FL) + topBadge();
    out += `<line x1="960" y1="150" x2="960" y2="790" stroke="#fff" stroke-width="8" stroke-dasharray="4 22" stroke-linecap="round"/>`;
    out += pop(badge('てつの ぼう', { fill: SK.ironDk, size: 48, pad: 40 }), t, cue(0) + 0.3, BX - 310, 240);
    // ぼう：1かいめ（cue0）と 2かいめ（cue1）
    const d1 = mid(0, 0.5), d2 = mid(1, 0.62), second = t >= cue(1) - 0.5;
    const rel = second ? d2 : d1, fall = fallOf((t - rel) * 2.2, FL - 6 - (YT + BL));
    const inO = second ? prog(t, cue(1) - 0.3, 0.3) : 1 - prog(t, cue(1) - 0.9, 0.3);
    let b = `<rect x="-26" y="${F1(fall)}" width="52" height="${BL}" rx="10" fill="${SK.iron}" stroke="${SK.ironDk}" stroke-width="7"/><rect x="-12" y="${F1(fall + 14)}" width="10" height="${BL - 28}" rx="5" fill="#fff" opacity="0.4"/>`;
    b += g(hand(eo(prog(t, rel, 0.3))), { y: 0 });
    out += g(b, { x: BX, y: YT, o: inO });
    out += pop(ctext(0, 0, 'おなじ ことが', { size: 44, w: 900, fill: C.ink }) + ctext(0, 60, 'おきて いる', { size: 44, w: 900, fill: C.ink }), t, mid(0, 0.6), BX - 310, 420, { end: cue(1) - 0.4 });
    // しらせが はやい
    if (second) {
      const z0 = cue(1) + 0.8, per = 0.9, n = Math.floor((t - z0) / per), ph = (t - z0) / per - n;
      if (t > z0 && t < d2 && n < 4 && ph < 0.35) { const y = YT + ph / 0.35 * BL;
        out += `<path d="M ${BX - 70} ${F1(y - 26)} L ${BX - 44} ${F1(y)} L ${BX - 70} ${F1(y + 26)} M ${BX + 70} ${F1(y - 26)} L ${BX + 44} ${F1(y)} L ${BX + 70} ${F1(y + 26)}" fill="none" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><rect x="${BX - 26}" y="${F1(y - 8)}" width="52" height="16" fill="${C.yellow}"/>`; }
      out += pop(ctext(0, 0, 'しらせが', { size: 44, w: 900, fill: C.ochre }) + ctext(0, 64, 'すごく はやい', { size: 52, w: 900, fill: C.ochre }), t, cue(1) + 0.9, BX - 310, 400);
      out += pop(badge('おくれは いっしゅん', { fill: C.redUi, size: 42, pad: 34 }), t, mid(1, 0.66), BX - 310, 600);
    }
    // スリンキー
    const so = lerp(0.35, 1, prog(t, cue(2) - 0.4, 0.4)), L = 420, YB = YT + L;
    const r0 = cue(2) + 1.0, dd = Math.max(3.4, (cueE(2) - cue(2)) * 0.6), tau = clamp((t - r0) / dd), u = uOf(tau), sf = fallOf((t - r0 - dd) * 0.9, FL - 8 - YB);
    let s = pop(badge('スリンキー', { fill: C.blueUi, size: 48, pad: 40 }), t, 0.4, SX - 360, 240);
    s += dashLine(SX - 180, SX + 180, YB, C.red, 0.9) + g(hand(eo(prog(t, r0, 0.4))), { x: SX, y: YT - 4 }) + g(slinky(L, { u, fall: sf, R: 110 }), { x: SX, y: YB });
    s += pop(ctext(0, 0, 'やわらかい ばね', { size: 44, w: 900, fill: C.blueUi }), t, cue(2) + 0.5, SX - 360, 380);
    s += pop(ctext(0, 0, 'つたわるのが', { size: 40, w: 900, fill: C.ink }) + ctext(0, 58, 'おそい', { size: 52, w: 900, fill: C.ink }), t, mid(2, 0.35), SX - 360, 480);
    s += pop(badge('めで みえる', { fill: C.accent, size: 46, pad: 38 }), t, mid(2, 0.7), SX - 360, 660);
    out += g(s, { o: so });
    return out;
  },
});

// 8. せいかいと、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mini = (u, fall = 0, o = {}) => slinky(250, { u, fall, R: 60, N: 14, c0: 7, sw: 5, ...o });
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -590, L1 = 'すこしの あいだ、くうちゅうで とまって いる', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      let row = `<rect x="380" y="420" width="1160" height="400" rx="34" fill="${SK.bg}"/>`;
      const YB = 740;
      [[620, 1, 'つるす'], [960, uOf(0.55), 'うえが ちぢむ'], [1300, uOf(0.93), 'したは まだ']].forEach(([x, u, lab], i) => {
        row += pop(mini(u), t, 2.0 + i * 0.5, x, YB) + g(ctext(x, YB + 44, lab, { size: 34, w: 900, fill: i === 2 ? C.red : C.ink }), { o: prog(t, 2.2 + i * 0.5, 0.3) });
        if (i < 2) row += g(arrow2(x + 120, 600, x + 220, 600, C.ochre, 9), { o: prog(t, 2.3 + i * 0.5, 0.3) });
      });
      row += dashLine(440, 1480, YB, C.red, prog(t, 3.2, 0.4));
      a += g(row, { o: prog(t, 1.8, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'スマホの スローさつえいで、おちる ところを とる', cue(1)],
        [dot(C.accent), 'うえと した、どっちが さきに うごく？ よそうする', cue(2)],
        [dot(C.ochre), 'さいしょの したの はしに、よこの せんを あわせる', cue(3)],
        [dot(C.redUi), 'てを はなすのは おとな。したに ものが ない ばしょで', cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 330 + i * 110); });
      const PX = 1570, PY = 500, W = 560, H = 560, cd = (fill = SK.bg) => card(W, H, { fill });
      const lab = (x, y, s, col = C.ink, size = 36) => ctext(x, y, s, { size, w: 900, fill: col });
      const loopU = (st, per = 3.2) => { const ph = ((t - st) % per) / per; return ph < 0.15 ? [1, 0] : ph < 0.75 ? [uOf((ph - 0.15) / 0.6), 0] : [0, Math.min(60, (ph - 0.75) * 400)]; };
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) { const [u, f] = loopU(cue(1));
        b += g(cd() + `<rect x="-125" y="-235" width="250" height="440" rx="30" fill="${C.ink}"/><rect x="-108" y="-205" width="216" height="372" rx="12" fill="#fff"/>` + g(mini(u, f, { R: 48 }), { x: 0, y: 100 }) + g(badge('スロー', { fill: C.red, size: 30, pad: 20 }), { x: -40, y: -170 }) + `<circle cx="0" cy="186" r="12" fill="#fff" opacity="0.8"/>` + lab(0, 245, 'ゆっくり とれる', C.accent, 38), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + g(mini(1), { x: -60, y: 150 }) + qmark(110, -100 + Math.sin(t * 3) * 6, 100, 0, 1) + qmark(110, 150 + Math.sin(t * 3 + 1) * 6, 100, 0, 1) + lab(110, -180, 'うえ', C.blueUi, 40) + lab(110, 70, 'した', C.red, 40) + lab(0, -235, 'どっちが さき？', C.ochre, 44), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const [u, f] = loopU(cue(3));
        b += g(cd() + g(mini(u, f), { x: 0, y: 130 }) + dashLine(-230, 230, 130, C.red, 1) + lab(172, 80, 'よこの せん', C.red, 34) + lab(0, -235, 'せんと くらべる', C.accent, 44), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd('#fdf3e3') + `<clipPath id="lk4"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#lk4)"><rect x="${-W / 2}" y="200" width="${W}" height="80" fill="${C.ochreSoft}"/>` + g(hand(0), { x: -90, y: -124 }) + `</g>` + g(mini(1), { x: -90, y: 130 }) +
        g(badge('おとな', { fill: C.redUi, size: 40, pad: 30 }), { x: 110, y: -170 }) + g(arrow2(40, -170, -30, -170, C.redUi, 8), {}) +
        `<rect x="-200" y="150" width="400" height="46" rx="12" fill="none" stroke="${C.accent}" stroke-width="6" stroke-dasharray="12 10"/>` + lab(120, 50, 'したに', C.accent, 36) + lab(120, 96, 'ものが ない', C.accent, 36), { x: PX, y: PY, o: p4 });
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
    const pg = 'くわしくは サイトの「ばねを おとすと したの はしは どう なるの？」へ ／ 出典は 概要欄に';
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
