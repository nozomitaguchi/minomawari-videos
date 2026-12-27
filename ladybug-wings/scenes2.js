// テントウムシの大きなはねは、どこにしまうの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const LB = { red: '#e23a2e', redDk: '#b3281f', black: '#22201e', belly: '#3d3835', wing: '#bcd9ee', wingDk: '#9cc0dc', wingLn: '#5f7f9b', leaf: '#6dbb63', leafDk: '#4c9a4a', bg: '#eef7e2', vein: '#d08a1e' };

// ---------- テントウムシ（上から見た絵。頭は上＝-y） ----------
// うすい後ろばね（左がわ。つけ根が原点、先は +y）。fold: 0 のびている → 1 先を折り返した。crease: 折り線の見えぐあい
function hindWingL(ang, fold, crease = 0, veinHi = 0) {
  const k = lerp(1, -0.78, eio(clamp(fold)));
  let o = `<path d="M 0 0 C -40 40 -52 120 -47 170 L 28 170 C 30 90 18 30 0 0 Z" fill="${LB.wing}" fill-opacity="0.78" stroke="${LB.wingLn}" stroke-width="3" stroke-linejoin="round"/>`;
  o += `<path d="M -2 6 C -34 44 -44 120 -41 166" fill="none" stroke="${LB.wingLn}" stroke-width="5" stroke-linecap="round"/>`;
  o += `<path d="M 4 24 Q 30 100 -22 166" fill="none" stroke="${veinHi > 0 ? mix(LB.wingLn, LB.vein, veinHi) : LB.wingLn}" stroke-width="${4 + 5 * veinHi}" stroke-linecap="round"/>`;
  o += `<g transform="translate(0 170) scale(1 ${F1(k * 100) / 100 || 0.01}) translate(0 -170)"><path d="M -47 170 C -42 250 -24 290 -6 300 C 14 280 26 230 28 170 Z" fill="${k < 0 ? LB.wingDk : LB.wing}" fill-opacity="0.82" stroke="${LB.wingLn}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M -41 172 C -38 240 -22 280 -8 294" fill="none" stroke="${LB.wingLn}" stroke-width="4" stroke-linecap="round"/>` +
    (crease > 0 ? `<path d="M -44 176 L 18 252" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="12 9" opacity="${crease}"/>` : '') + `</g>`;
  if (crease > 0) o += `<path d="M -54 170 L 36 170" stroke="${C.red}" stroke-width="6" stroke-dasharray="12 9" opacity="${crease}"/>`;
  return `<g transform="translate(-30 -80) rotate(${F1(ang)})">${o}</g>`;
}
// かたい前ばね（左がわ）
function elytronL(ea, clear, edge = 0) {
  const d = 'M 0 -92 L 0 142 C -70 140 -116 90 -118 20 C -120 -40 -100 -80 -66 -96 Z';
  let o = clear ? `<path d="${d}" fill="#dff1fa" fill-opacity="0.34" stroke="#7fb0c9" stroke-width="5" stroke-linejoin="round"/>`
    : `<path d="${d}" fill="${LB.red}" stroke="${LB.redDk}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M 0 -86 A 20 20 0 0 0 0 -46 Z" fill="${LB.black}"/><circle cx="-66" cy="-20" r="15" fill="${LB.black}"/><circle cx="-36" cy="38" r="19" fill="${LB.black}"/><circle cx="-72" cy="80" r="14" fill="${LB.black}"/>`;
  o += `<path d="M -98 -40 Q -108 6 -100 50" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${clear ? 0.8 : 0.35}"/>`;
  if (edge > 0) o += `<path d="M 0 142 C -70 140 -116 90 -118 20" fill="none" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round" opacity="${edge}"/>`;
  return `<g transform="translate(-20 -92) rotate(${F1(ea)}) translate(20 92)">${o}</g>`;
}
// open: 前ばねの開きぐあい 0〜1。wa: 後ろばねの角度（null なら見えない）。walk: 足の動き（秒）
function bug({ open = 0, wa = null, fold = 0, crease = 0, clear = false, edge = 0, walk = null, veinHi = 0 } = {}) {
  const ea = open * 62, mir = s => `<g transform="scale(-1 1)">${s}</g>`;
  let o = '';
  [[-72, -98], [0, 4], [70, 104]].forEach(([y0, y1], i) => {
    const w = walk === null ? 0 : Math.sin(walk * 14 + i * 2.1) * 9;
    o += `<path d="M -70 ${y0} L -132 ${y1 + w}" stroke="${LB.black}" stroke-width="9" stroke-linecap="round"/><path d="M 70 ${y0} L 132 ${y1 - w}" stroke="${LB.black}" stroke-width="9" stroke-linecap="round"/>`;
  });
  o += `<ellipse cx="0" cy="22" rx="100" ry="120" fill="${LB.belly}"/>` + [-30, 10, 50, 88].map(y => `<path d="M ${-92 + Math.abs(y - 20) * 0.35} ${y} Q 0 ${y + 16} ${92 - Math.abs(y - 20) * 0.35} ${y}" fill="none" stroke="#5a534e" stroke-width="4"/>`).join('');
  if (wa !== null) o += hindWingL(wa, fold, crease, veinHi) + mir(hindWingL(wa, fold, crease, veinHi));
  o += elytronL(ea, clear, edge) + mir(elytronL(ea, clear, edge));
  o += `<path d="M -22 -166 Q -40 -196 -58 -190 M 22 -166 Q 40 -196 58 -190" fill="none" stroke="${LB.black}" stroke-width="6" stroke-linecap="round"/>`;
  o += `<ellipse cx="0" cy="-148" rx="44" ry="27" fill="${LB.black}"/><circle cx="-19" cy="-157" r="6.5" fill="#fff"/><circle cx="19" cy="-157" r="6.5" fill="#fff"/>`;
  o += `<ellipse cx="0" cy="-112" rx="82" ry="40" fill="${LB.black}"/><ellipse cx="-52" cy="-120" rx="17" ry="12" fill="#fff"/><ellipse cx="52" cy="-120" rx="17" ry="12" fill="#fff"/>`;
  return o;
}
const flapA = t => 92 + Math.sin(t * 26) * 16;
// 葉っぱの背景
const leafBg = () => `<rect width="1920" height="1080" fill="${LB.bg}"/>` +
  [[200, 300, 150], [1700, 220, 190], [1500, 860, 170], [330, 820, 120]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dcefc9" opacity="0.8"/>`).join('');
// 線つきの名札（文字の左右どちらかから相手へ線をのばす）
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46, sub = '' } = {}) {
  if (o <= 0) return '';
  const w = Math.max(tw(str, size, 900), sub ? tw(sub, size * 0.72, 700) : 0), sx = tx < x ? x - w / 2 - 18 : x + w / 2 + 18;
  return g(`<line x1="${sx}" y1="${y}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * (sub ? 2.5 : 1.6)}" rx="16" fill="#fff" opacity="0.9"/>` +
    ctext(x, y + 2, str, { size, w: 900, fill: col }) + (sub ? ctext(x, y + size * 1.05, sub, { size: size * 0.72, w: 700, fill: C.ink }) : ''), { o });
}
// 巻き尺。ext: 引き出した長さ、bend: 折れ角（度）、bx: 折れる位置
function tapeMeasure(ext, bend = 0, bx = 0.5) {
  const L = ext, b = L * bx;
  let o = `<rect x="0" y="-13" width="${F1(Math.max(b, 0))}" height="26" fill="#f3e9b4" stroke="#b9a85a" stroke-width="3"/>`;
  for (let x = 30; x < b; x += 30) o += `<line x1="${x}" y1="-13" x2="${x}" y2="${x % 90 === 0 ? 3 : -3}" stroke="#6b6240" stroke-width="3"/>`;
  let tip = `<rect x="0" y="-13" width="${F1(Math.max(L - b, 0))}" height="26" fill="#f3e9b4" stroke="#b9a85a" stroke-width="3"/>`;
  for (let x = 30 - (b % 30); x < L - b; x += 30) tip += `<line x1="${F1(x)}" y1="-13" x2="${F1(x)}" y2="-3" stroke="#6b6240" stroke-width="3"/>`;
  tip += `<rect x="${F1(L - b - 6)}" y="-20" width="12" height="40" rx="3" fill="#8b8f94"/>`;
  o += `<g transform="translate(${F1(b)} 0) rotate(${F1(bend)})">${tip}</g>`;
  o += `<rect x="-170" y="-90" width="180" height="170" rx="30" fill="${C.yellow}" stroke="#c48f00" stroke-width="5"/><circle cx="-80" cy="-5" r="50" fill="#fff3c4" stroke="#c48f00" stroke-width="5"/><circle cx="-80" cy="-5" r="12" fill="#c48f00"/><rect x="-6" y="-24" width="18" height="48" rx="5" fill="${C.housing}"/>`;
  return o;
}
// まがった断面（テープ・スプリング）の丸い図
const arcIcon = (col) => `<circle r="74" fill="#fff" stroke="${col}" stroke-width="6"/><path d="M -44 16 Q 0 -44 44 16" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round"/>`;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = leafBg() + topBadge();
    const BX = 760;
    out += `<path d="M ${BX - 120} 1080 Q ${BX - 70} 640 ${BX} 330 Q ${BX + 70} 640 ${BX + 120} 1080 Z" fill="${LB.leaf}"/><path d="M ${BX} 350 L ${BX} 1080" stroke="${LB.leafDk}" stroke-width="8"/>`;
    const cl = eio(prog(t, cue(0), cueE(0) - cue(0)));
    const op = eo(prog(t, cue(1) + 0.4, 0.5)), un = eio(prog(t, cue(1) + 1.1, 1.0));
    const T0 = cueE(1) + 0.3, fl = prog(t, T0, 2.6), up = fl * fl;
    const y = lerp(900, 470, cl) - up * 1100, x = BX + up * 120;
    const flapping = t > cue(1) + 2.3;
    if (y > -300) out += g(bug({ open: op, wa: op > 0.9 ? (flapping ? flapA(t) : lerp(0, 92, un)) : null, fold: 1 - un, walk: cl > 0 && cl < 1 ? t : null }), { x, y, s: 0.9, r: up * 8 });
    out += kidShow('B', t, 1500, 850, { s: 0.6, start: cue(1) + 0.6, n: 0, enter: 'slideR', side: 'left', look: [-7, -7], end: cue(3) - 0.2 });
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      let c = card(980, 470);
      c += g(bug({ open: 1, wa: 92 }), { x: -220, y: 10, s: 0.56 });
      c += `<path d="M 10 -20 L 110 -20 M 84 -46 L 112 -20 L 84 6" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
      c += g(bug({}), { x: 290, y: 10, s: 0.56 }) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: 430, y: -130 + Math.sin(t * 3) * 6 });
      c += ctext(0, 186, 'おおきな はねは どこへ？', { size: 46, w: 900 });
      out += g(c, { x: 1060, y: 420 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">テントウムシの <tspan fill="${LB.red}">大きな はね</tspan>は</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どこに しまうの？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(bug({ open: 1, wa: 92 }), { s: 0.62 }), t, t0 + 1.8, 960, 860);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうやって しまうのかな？', { size: 70, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'さきに あかい ふたを とじて、あとから ひきこむ'], ['②', 'さきに うすい はねを たたんで、ふたを とじる'], ['③', 'あしを つかって、ちいさく まるめる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(bug({ open: 1, wa: 92 }), { s: 0.42 }), t, 0.8, 1680, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 赤いふたと、うすいはね
SCENES.push({
  id: 'two',
  draw(t) {
    let out = leafBg() + topBadge();
    const X = 700, Y = 500, S = 1.45;
    const op = eo(prog(t, cue(1) - 0.2, 0.6)), un = eio(prog(t, cue(1) + 0.5, 1.0));
    const flapping = t > cue(1) + 1.8 && t < cue(2) - 0.3;
    out += g(bug({ open: op, wa: op > 0.9 ? (flapping ? 92 + Math.sin(t * 26) * 10 : lerp(0, 92, un)) : null, fold: 1 - un }), { x: X, y: Y, s: S });
    // さやばねの名札：開く前は背中、開いたあとは右の前ばね
    const etx = lerp(X + 80 * S, X + 150 * S, op), ety = lerp(Y + 30 * S, Y + 10 * S, op);
    out += tag(1500, 600, 'さやばね', etx, ety, prog(t, cue(0) + 1.6, 0.4), { col: LB.redDk, size: 60, sub: 'かたい おおい' });
    out += tag(1500, 300, 'うしろばね', X + 250 * S, Y - 90 * S, prog(t, cue(1) + 2.0, 0.4), { col: C.blueUi, size: 60, sub: 'うすい・はばたく' });
    out += pop(badge('うすい はねを まもる ふた', { fill: LB.redDk, size: 44 }), t, cue(2) + 0.8, 1440, 800);
    return out;
  },
});

// 4. 先にふたを閉める
SCENES.push({
  id: 'close',
  draw(t) {
    let out = leafBg() + topBadge();
    out += `<path d="M 180 1080 Q 120 520 760 170 Q 1400 520 1340 1080 Z" fill="${LB.leaf}"/><path d="M 760 190 L 760 1080" stroke="${LB.leafDk}" stroke-width="10"/>` +
      [0, 1, 2, 3].map(i => `<path d="M 760 ${380 + i * 170} L ${470 - i * 40} ${300 + i * 170} M 760 ${380 + i * 170} L ${1050 + i * 40} ${300 + i * 170}" stroke="${LB.leafDk}" stroke-width="6" opacity="0.7"/>`).join('');
    const X = 760, Y = 450, S = 1.3;
    const land = eo(prog(t, cue(0) + 0.2, 2.0)), y = lerp(1420, Y, land);
    const back2 = eio(prog(t, cue(0) + 2.5, 0.7));           // 後ろばねを後ろへ向ける
    const cls = eio(prog(t, cue(1) + 0.6, 0.6));             // 前ばねを閉じる
    const cr = prog(t, cue(2) + 3.2, 0.6), fd = eio(prog(t, cue(2) + 5.0, 2.0)) * 0.3;
    const edge = win(t, cue(2) + 0.6, cue(3) + 0.4, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
    const wa = land < 1 ? flapA(t) : lerp(92, 0, back2);
    out += g(bug({ open: 1 - cls, wa, fold: fd, crease: cr, edge: Math.max(0, edge) }), { x: X, y, s: S });
    out += pop(badge('さきに ふたを とじる', { fill: LB.redDk, size: 46 }), t, cue(1) + 1.4, 1440, 250);
    out += tag(1420, 400, 'まだ はみだして いる', X + 40, Y + 190 * S, win(t, cue(1) + 2.2, cue(2) + 0.2, 0.3), { col: C.blueUi, size: 42 });
    out += tag(1420, 400, 'ふたの ふちに あてる', X + 104 * S, Y + 70 * S, win(t, cue(2) + 0.8, cue(2) + 3.2, 0.3), { col: C.ochre, size: 42 });
    out += tag(1420, 400, 'きまった せんで おりめ', X + 30, Y + 174 * S, win(t, cue(2) + 3.4, 1e9, 0.3), { col: C.red, size: 42 });
    out += kidShow('K', t, 1600, 840, { s: 0.7, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. おなかで引きこむ（横から見た図）
function sideBug(A, pull) {
  const P = 135 * (1 - pull);
  let o = `<rect x="-430" y="0" width="900" height="44" rx="22" fill="${LB.leaf}"/>`;
  [[-150, 0], [-40, 0], [80, 0]].forEach(([x]) => { o += `<path d="M ${x} -40 L ${x - 14} -2" stroke="${LB.black}" stroke-width="10" stroke-linecap="round"/>`; });
  o += `<path d="M -190 -120 C -120 -290 190 -290 290 -40 L 250 -40 C 160 -60 -100 -60 -190 -120 Z" fill="${LB.red}" opacity="0.14"/>`;
  // おなか（後ろがわが持ち上がる）
  o += `<g transform="translate(-150 -62) rotate(${F1(-A)}) translate(150 62)"><ellipse cx="40" cy="-62" rx="196" ry="54" fill="${LB.belly}"/>` +
    [-40, 30, 100, 170].map(x => `<path d="M ${x} -112 Q ${x + 12} -62 ${x} -12" fill="none" stroke="#5a534e" stroke-width="4"/>`).join('') + `</g>`;
  o += `<ellipse cx="-205" cy="-78" rx="62" ry="50" fill="${LB.black}"/><circle cx="-262" cy="-52" r="38" fill="${LB.black}"/><circle cx="-278" cy="-60" r="7" fill="#fff"/>`;
  // うすいはね（ふたとおなかのあいだ → 後ろへはみ出す）
  const ex = 262 + P, ey = -52 + P * 0.32;
  const wp = `M -150 -150 C -60 -232 170 -232 250 -84 L ${F1(ex)} ${F1(ey)}`;
  if (pull > 0.02) o += `<path d="M 236 -96 C 180 -176 60 -200 -40 -176" fill="none" stroke="${LB.wingLn}" stroke-width="5" stroke-linecap="round" opacity="${clamp(pull * 1.4)}"/>`;
  o += `<path d="${wp}" fill="none" stroke="${LB.wing}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="${wp}" fill="none" stroke="${LB.wingLn}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  // ふた（さやばね）
  o += `<path d="M -190 -120 C -120 -290 190 -290 290 -40" fill="none" stroke="${LB.red}" stroke-width="32" stroke-linecap="round"/><path d="M -190 -120 C -120 -290 190 -290 290 -40" fill="none" stroke="${LB.redDk}" stroke-width="4" stroke-linecap="round" transform="translate(0 -16)" opacity="0.5"/>`;
  o += `<circle cx="-60" cy="-229" r="13" fill="${LB.black}"/><circle cx="90" cy="-226" r="13" fill="${LB.black}"/><circle cx="212" cy="-150" r="12" fill="${LB.black}"/>`;
  return o;
}
SCENES.push({
  id: 'pull',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const X = 900, Y = 720, S = 1.5;
    const b0 = cue(0) + 1.2, per = 1.15;
    const ph = t > b0 ? ((t - b0) % per) / per : 0, bob = t > b0 ? Math.pow(Math.sin(ph * Math.PI), 2) : 0;
    const p0 = cue(1) + 0.2, p1 = cueE(1) + 0.8, n = 5;
    const u = clamp((t - p0) / (p1 - p0)) * n, pull = t < p0 ? 0 : Math.min(1, (Math.floor(u) + eio(clamp((u % 1) * 2))) / n);
    const still = t > p1 + 0.4;
    out += g(sideBug(still ? 0 : bob * 9, pull), { x: X, y: Y, s: S });
    out += pop(badge('よこから みた ず', { fill: C.muted, size: 34 }), t, 0.3, 1640, 165);
    if (!still && t > b0) out += g(`<path d="M 0 30 L 0 -30 M -22 -6 L 0 -32 L 22 -6" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: X + 150 * S, y: Y - 62 * S - bob * 30, o: 0.4 + 0.6 * bob });
    out += pop(badge('おなかを もちあげる', { fill: C.ink, size: 46 }), t, cue(0) + 1.0, 520, 250, { end: cue(1) + 0.2 });
    out += tag(1420, 330, 'うすい はね', X + (262 + 135 * (1 - pull) * 0.6) * S, Y - 40 * S, win(t, cue(0) + 2.6, cue(2) + 0.2, 0.3), { col: C.blueUi, size: 46 });
    out += pop(badge('すこしずつ ふたの したへ', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.4, 520, 250, { end: cue(2) + 0.2 });
    out += tag(560, 230, 'あかい ふた（さやばね）', X - 40 * S, Y - 262 * S, prog(t, cue(2) + 0.3, 0.4), { col: LB.redDk, size: 46 });
    out += pop(badge('しまう ための どうぐにも なる', { fill: LB.redDk, size: 46 }), t, cue(2) + 1.6, 1380, 264);
    return out;
  },
});

// 6. 見えないところを、どう調べたか
const camera = () => `<rect x="-120" y="-70" width="240" height="140" rx="22" fill="${C.housing}"/><rect x="-80" y="-98" width="90" height="34" rx="10" fill="${C.housing}"/><circle cx="-124" cy="0" r="56" fill="#55606a" stroke="${C.housing}" stroke-width="10"/><circle cx="-130" cy="0" r="30" fill="#9fd0ea"/><circle cx="-140" cy="-10" r="9" fill="#fff" opacity="0.9"/><circle cx="84" cy="-40" r="10" fill="${C.red}"/>`;
SCENES.push({
  id: 'clear',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const X = 560, Y = 500, S = 1.3;
    const sw = cue(3) + 0.6, isClear = t > sw;
    let fold = 1, wa = null;
    if (isClear) { const c = ((t - sw - 0.8) % 4.2); wa = 0; fold = t < sw + 0.8 ? 0 : c < 2.2 ? eio(c / 2.2) : c < 3.4 ? 1 : 1 - eio((c - 3.4) / 0.8); }
    out += g(bug({ clear: isClear, wa, fold }), { x: X, y: Y, s: S });
    if (isClear) { const k = prog(t, sw, 0.6); if (k < 1) out += `<circle cx="${X}" cy="${Y + 20}" r="${F1(120 + 200 * k)}" fill="none" stroke="${C.yellow}" stroke-width="10" opacity="${1 - k}"/>`; }
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: X + 250, y: 300 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.6, cue(1) + 0.2, 0.3) });
    out += pop(badge('ふたの したは みえない', { fill: C.muted, size: 44 }), t, cue(0) + 1.0, X, 840 - 60, { end: cue(1) + 0.2 });
    // にせものの さやばね
    const aO = win(t, cue(1) + 0.2, cue(3) + 0.3, 0.4);
    if (aO > 0) {
      let a = pop(badge('とうきょうだいがく などの けんきゅうチーム', { fill: C.accent, size: 36 }), t, cue(1) + 0.3, 1340, 200);
      const el = (clear) => `<g transform="translate(60 0)">${elytronL(0, clear)}</g>`;
      a += pop(g(el(false), { s: 1.1 }) + ctext(0, 200, 'ほんもの', { size: 40, w: 900, fill: LB.redDk }), t, cue(1) + 1.0, 1130, 440);
      a += g(`<path d="M -40 0 L 40 0 M 14 -26 L 42 0 L 14 26" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 1340, y: 440, o: prog(t, cue(1) + 2.4, 0.4) });
      a += pop(g(el(true), { s: 1.1 }) + ctext(0, 200, 'とうめいな にせもの', { size: 40, w: 900, fill: C.blueUi }), t, cue(1) + 3.0, 1560, 440);
      a += pop(`<rect x="-22" y="-70" width="44" height="50" rx="8" fill="${C.housing}"/><rect x="-36" y="-24" width="72" height="86" rx="16" fill="#f3a9c0" stroke="#d9799b" stroke-width="4"/>` + text(60, 22, 'ネイルアートの ざいりょう', { size: 40, w: 900, anchor: 'start' }), t, cue(2) + 0.3, 1060, 730);
      out += g(a, { o: aO });
    }
    // 高速度カメラ
    const bO = prog(t, cue(3) + 0.4, 0.4);
    if (bO > 0) {
      let b = tag(1340, 230, 'とうめいな ふたに つけかえた', X + 96 * S, Y - 20 * S, prog(t, cue(3) + 0.9, 0.4), { col: C.blueUi, size: 42 });
      b += `<path d="M 1130 520 L ${X + 150} ${Y - 60} M 1130 560 L ${X + 150} ${Y + 110}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="16 12" opacity="${prog(t, cue(3) + 3.2, 0.4)}"/>`;
      b += pop(camera() + ctext(0, 130, 'こうそくど カメラで さつえい', { size: 42, w: 900 }), t, cue(3) + 2.8, 1380, 540);
      b += pop(badge('2017ねんに はっぴょう', { fill: C.ochre, size: 46 }), t, cueE(3) - 1.6, 1380, 780);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. 巻き尺と同じ「すじ」
SCENES.push({
  id: 'tape',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 大きなはね（横向き）
    const hi = prog(t, cue(0) + 1.6, 0.5) * (0.75 + 0.25 * Math.sin(t * 5));
    out += pop(`<g transform="rotate(-90) scale(2.1)"><g transform="translate(30 80)">${hindWingL(0, 0, 0, hi)}</g></g>`, t, 0.3, 200, 330);
    out += tag(560, 180, 'みかづきの かたちの すじ', 420, 318, prog(t, cue(0) + 2.0, 0.4), { col: LB.vein, size: 44 });
    // 巻き尺
    const a = cue(2), d = cueE(2) - cue(2);
    const ext = 560 * eo(prog(t, cue(1) + 0.3, 1.0));
    const bt = (t - a) / d;
    let bend = 0;
    if (bt > 0.36 && bt <= 0.72) bend = 62 * eio(clamp((bt - 0.36) / 0.14));
    else if (bt > 0.72) { const r = (t - (a + 0.72 * d)); bend = 62 * Math.exp(-r * 7) * Math.cos(r * 16); }
    const TX = 330, TY = 590;
    if (t > cue(1) - 0.1) {
      out += g(tapeMeasure(ext, bend, 0.55), { x: TX, y: TY, o: prog(t, cue(1) - 0.1, 0.4) });
      out += g(ctext(TX - 80, TY + 130, 'まきじゃく', { size: 42, w: 900 }), { o: prog(t, cue(1) + 0.4, 0.4) });
      // 折るところを押す矢印
      const push = win(t, a + 0.3 * d, a + 0.72 * d, 0.25);
      if (push > 0) out += g(`<path d="M 0 -80 L 0 -22 M -20 -44 L 0 -20 L 20 -44" fill="none" stroke="${C.red}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: TX + 560 * 0.55, y: TY - 20, o: push });
    }
    // 断面の丸い図（おなじ つくり）
    const sO = win(t, cue(1) + 1.6, cue(2) + 0.1, 0.4);
    if (sO > 0) {
      let s = `<line x1="1180" y1="330" x2="780" y2="330" stroke="${LB.vein}" stroke-width="5" stroke-dasharray="12 10"/><line x1="1180" y1="640" x2="${TX + 480}" y2="${TY}" stroke="#b9a85a" stroke-width="5" stroke-dasharray="12 10"/>`;
      s += g(arcIcon(LB.vein), { x: 1250, y: 330 }) + g(arcIcon('#a8963f'), { x: 1250, y: 640 });
      s += ctext(1250, 485, '＝', { size: 80, w: 900, fill: C.ochre });
      s += text(1360, 440, 'きりくちが', { size: 44, w: 900, anchor: 'start' }) + text(1360, 500, 'まがって いる', { size: 44, w: 900, anchor: 'start' }) + text(1360, 570, 'おなじ つくり', { size: 48, w: 900, anchor: 'start', fill: C.accent });
      out += g(s, { o: sO });
    }
    const lab = (s, col, st, en) => g(badge(s, { fill: col, size: 48 }), { x: 1250, y: 250, o: win(t, st, en, 0.3) });
    out += lab('ひろげると まっすぐで かたい', C.blueUi, a + 0.2, a + 0.34 * d);
    out += lab('ある ばしょで おれまがる', C.redUi, a + 0.36 * d, a + 0.7 * d);
    out += lab('はなすと もとに もどる', C.accent, a + 0.72 * d, cue(3) - 0.1);
    out += kidShow('S', t, 1640, 850, { s: 0.55, start: cue(3) - 1.3, n: 0, side: 'left', end: cue(4) + 0.3 });
    // まとめ
    const m = prog(t, cue(4) + 0.2, 0.4);
    if (m > 0) {
      const dd = cueE(4) - cue(4);
      out += pop(card(560, 330) + g(bug({ open: 1, wa: 92 }), { y: -30, s: 0.5 }) + ctext(0, 118, 'とぶ とき：じょうぶ', { size: 42, w: 900, fill: C.blueUi }), t, cue(4) + 0.3, 1180, 330);
      out += pop(card(420, 330) + g(bug({}), { y: -30, s: 0.5 }) + ctext(0, 118, 'しまう とき：ちいさい', { size: 36, w: 900, fill: LB.redDk }), t, cue(4) + 0.3 + dd * 0.28, 1690, 330);
      out += pop(badge('りょうほう できる', { fill: C.accent, size: 50, pad: 44 }), t, cue(4) + dd * 0.6, 1400, 600);
    }
    return out;
  },
});

// 8. 人の道具にも
const useIcons = {
  sat: `<rect x="-36" y="-30" width="72" height="60" rx="8" fill="#8b98a8"/><rect x="-150" y="-22" width="104" height="44" fill="${C.blueUi}"/><rect x="46" y="-22" width="104" height="44" fill="${C.blueUi}"/><path d="M -98 -22 L -98 22 M 98 -22 L 98 22" stroke="#fff" stroke-width="3"/><path d="M -34 -64 Q 0 -30 34 -64 Z" fill="#dfe6ee" stroke="#8b98a8" stroke-width="5"/><line x1="0" y1="-46" x2="0" y2="-88" stroke="#8b98a8" stroke-width="5"/><circle cx="0" cy="-90" r="7" fill="${C.red}"/>`,
  med: `<rect x="-90" y="-50" width="180" height="100" rx="20" fill="#fff" stroke="${C.blueUi}" stroke-width="6"/><path d="M -46 0 L -14 0 M -30 -16 L -30 16" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/><circle cx="40" cy="0" r="22" fill="${C.blueSoft}" stroke="${C.blueUi}" stroke-width="5"/>`,
  kasa: `<path d="M -110 10 A 110 100 0 0 1 110 10 Q 82 -14 55 10 Q 28 -14 0 10 Q -28 -14 -55 10 Q -82 -14 -110 10 Z" fill="${C.redUi}"/><path d="M 0 -92 L 0 78 Q 0 100 22 100 Q 40 100 40 82" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`,
  sensu: `<path d="M 0 70 L -118 -30 A 155 155 0 0 1 118 -30 Z" fill="#f6dfa8" stroke="${C.ochre}" stroke-width="5" stroke-linejoin="round"/>` + [-0.62, -0.31, 0, 0.31, 0.62].map(a => `<line x1="0" y1="70" x2="${F1(Math.sin(a) * 160)}" y2="${F1(70 - Math.cos(a) * 160)}" stroke="${C.ochre}" stroke-width="4"/>`).join('') + `<circle cx="0" cy="70" r="9" fill="${C.ink}"/>`,
};
SCENES.push({
  id: 'use',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // たたむ ⇔ 広げる
    const c = (t % 3.6), fold = c < 1.2 ? 1 - eio(c / 1.2) : c < 2.2 ? 0 : c < 3.2 ? eio((c - 2.2) / 1.0) : 1;
    out += pop(`<g transform="rotate(-90) scale(2.2)"><g transform="translate(30 80)">${hindWingL(0, fold)}</g></g>`, t, -1, 140, 290);   // 場面の頭で背景だけにならないよう、はねは最初から出しておく
    out += pop(badge('おりたためる', { fill: LB.redDk, size: 44 }), t, cue(0) + 0.6, 1030, 250);
    out += pop(badge('ひろげると かたい', { fill: C.blueUi, size: 44 }), t, cue(0) + 2.2, 1440, 250);
    out += g(ctext(1235, 360, 'ひとの どうぐにも やくだつと きたい されて いる', { size: 38, w: 900, fill: C.accent }), { o: prog(t, cue(0) + 4.2, 0.4) });
    const d = cueE(1) - cue(1);
    const items = [['sat', 'じんこうえいせいの', 'アンテナ', 0.05], ['med', 'ちいさな', 'いりょうの きかい', 0.42], ['kasa', 'かさ', '', 0.7], ['sensu', 'せんす', '', 0.82]];
    items.forEach(([k, s1, s2, f], i) => {
      out += pop(card(400, 330) + g(useIcons[k], { y: -50 }) + ctext(0, s2 ? 84 : 104, s1, { size: 36, w: 900 }) + (s2 ? ctext(0, 128, s2, { size: 36, w: 900 }) : ''), t, cue(1) + d * f, 300 + i * 440, 620);
    });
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
      const CX = 960, CY = 300, NX = -590, L1 = 'さきに あかい ふたを とじて、あとから ひきこむ', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // とじる → 引きこむ
      const cls = eio(prog(t, 2.4, 0.6)), fd = eio(prog(t, 3.6, 2.2));
      a += pop(g(bug({ open: 1 - cls, wa: 0, fold: fd, clear: false }), { s: 0.95 }), t, 1.8, 760, 600);
      a += pop(g(bug({ wa: 0, fold: fd, clear: true }), { s: 0.95 }) + ctext(270, 10, 'ふたの した', { size: 36, w: 900, fill: C.blueUi }), t, 2.2, 1220, 600);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'テントウムシを、さわらずに みる', C.ink],
        [dot(C.accent), 'とまった すぐあと、うすい はねが みえる？', C.ink],
        [dot(C.ochre), 'まきじゃくを よこから そっと おして みる', C.ink],
        [warn, 'おとなと いっしょに。ゆっくり もどす', C.red],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 960, 44, 900)));
      items.forEach(([icn, s, col], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 130, 350 + i * 120); });
      const PX = 1540, PY = 500, W = 560, H = 540, cd = (f = LB.bg) => card(W, H, { fill: f });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + `<path d="M -200 270 Q -160 -40 0 -200 Q 160 -40 200 270 Z" fill="${LB.leaf}"/>` + g(bug({ walk: t * 0.3 }), { y: 20, s: 0.7 }) + ctext(0, 222, 'さわらない', { size: 42, w: 900, fill: '#fff' }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const pu = 6 * Math.sin(t * 4);
        b += g(cd() + g(bug({ wa: 0, fold: 0 }), { y: -50, s: 0.8 }) + `<circle cx="0" cy="96" r="${F1(62 + pu)}" fill="none" stroke="${C.red}" stroke-width="8"/>` + ctext(0, 216, 'おしりの さきを みる', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const c = (t % 3), bd = c < 1 ? 55 * eio(c) : c < 1.6 ? 55 : 55 * Math.exp(-(c - 1.6) * 7) * Math.cos((c - 1.6) * 16);
        b += g(cd('#fff') + g(tapeMeasure(300, bd, 0.5), { x: -70, y: 0, s: 0.9 }) + `<path d="M 65 -110 L 65 -40 M 45 -62 L 65 -38 L 85 -62" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${c < 1.6 ? 1 : 0.2}"/>` + ctext(0, 210, 'よこから そっと', { size: 40, w: 900 }), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd('#fff') + g(tapeMeasure(lerp(300, 120, eio(clamp((t - cue(4) - 1.5) / 4))), 0, 0.5), { x: -70, y: -10, s: 0.9 }) + ctext(0, -190, 'ゆびを はさまない', { size: 42, w: 900, fill: C.red }) + ctext(0, 200, 'ゆっくり もどす', { size: 42, w: 900 }), { x: PX, y: PY, o: p4 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「テントウムシ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
