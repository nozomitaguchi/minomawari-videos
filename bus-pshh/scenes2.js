// ---------- バスの プシュー の道具 ----------
const SKIN = '#f6d6bd', SKIN_DK = '#d9a688', HAIR = '#3a2a22';
const BS = {
  sky: '#cfe9f7', road: '#8d939c', roadDk: '#6f757e', walk: '#d9d4c8', room: '#fbefd9',
  body: '#fff4dc', line: '#5b5448', green: '#4f9d6b', greenDk: '#2f6f48', win: '#bfe3f4', winDk: '#6fa9c4', tire: '#33363b', hub: '#b9c2c9',
  air: '#7cc4ee', airDk: '#2f86c4', spring: '#e8873a', springDk: '#a8541a', metal: '#9aa6ae', metalDk: '#5d6873', pad: '#c9543f',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const roomBg = () => `<rect width="1920" height="1080" fill="${BS.room}"/>`;
// 子どもの顔（正面）
function kidFace(t, { eyes = 'open', mouth = 'smile' } = {}) {
  const blink = eyes === 'closed' || (t % 3.4) > 3.25;
  let b = `<circle cx="-150" cy="14" r="24" fill="${SKIN}"/><circle cx="150" cy="14" r="24" fill="${SKIN}"/><circle r="150" fill="${SKIN}"/>`;
  b += `<path d="M -151 6 Q -170 -170 0 -172 Q 170 -170 151 6 Q 120 -92 0 -98 Q -120 -92 -151 6 Z" fill="${HAIR}"/>`;
  b += `<ellipse cx="-54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/><ellipse cx="54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/>`;
  b += `<circle cx="-90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/><circle cx="90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/><ellipse cx="0" cy="36" rx="14" ry="9" fill="#eab59f"/>`;
  b += mouth === 'o' ? `<ellipse cx="0" cy="98" rx="22" ry="24" fill="#8a3b33"/>` : `<path d="M -26 92 Q 0 114 26 92" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  return b;
}
// タイヤ（まん中 0,0）
const wheel = (r, ang = 0) => `<circle r="${r}" fill="${BS.tire}"/><g transform="rotate(${F1(ang)})"><circle r="${r * 0.56}" fill="${BS.hub}" stroke="${BS.metalDk}" stroke-width="${Math.max(3, r * 0.06)}"/>` +
  [0, 60, 120].map(a => `<line x1="${-r * 0.5}" y1="0" x2="${r * 0.5}" y2="0" stroke="${BS.metalDk}" stroke-width="${Math.max(3, r * 0.07)}" transform="rotate(${a})"/>`).join('') + `<circle r="${r * 0.16}" fill="${BS.metalDk}"/></g>`;
// バス（よこから。右むき。地面の まん中が x, y）
function bus(x, y, s = 1, { spin = 0, door = 0, o = 1, tilt = 0 } = {}) {
  let b = `<rect x="-360" y="-350" width="720" height="296" rx="38" fill="${BS.body}" stroke="${BS.line}" stroke-width="8"/>`;
  b += `<rect x="-356" y="-160" width="712" height="56" fill="${BS.green}"/>`;
  for (let i = 0; i < 4; i++) b += `<rect x="${-322 + i * 118}" y="-312" width="100" height="110" rx="12" fill="${BS.win}" stroke="${BS.winDk}" stroke-width="5"/>`;
  // ドア
  const dw = 44 * (1 - door * 0.82);
  b += `<rect x="158" y="-312" width="92" height="246" rx="8" fill="#4a4f57"/>` + `<rect x="158" y="-312" width="${F1(dw)}" height="246" rx="6" fill="${BS.win}" stroke="${BS.winDk}" stroke-width="5"/><rect x="${F1(250 - dw)}" y="-312" width="${F1(dw)}" height="246" rx="6" fill="${BS.win}" stroke="${BS.winDk}" stroke-width="5"/>`;
  b += `<path d="M 268 -312 L 322 -312 Q 346 -312 346 -288 L 346 -196 L 268 -196 Z" fill="${BS.win}" stroke="${BS.winDk}" stroke-width="5" stroke-linejoin="round"/>`;
  b += `<circle cx="340" cy="-126" r="13" fill="#ffd95e" stroke="${BS.line}" stroke-width="4"/><rect x="-362" y="-140" width="12" height="30" rx="4" fill="${C.red}"/>`;
  b += g(wheel(58, spin), { x: -212, y: -58 }) + g(wheel(58, spin), { x: 204, y: -58 });
  return g(b, { x, y, s, o, r: tilt });
}
// バス（まえから。地面の まん中が 0,0）
function busFront() {
  let b = `<rect x="-142" y="-44" width="44" height="44" rx="8" fill="${BS.tire}"/><rect x="98" y="-44" width="44" height="44" rx="8" fill="${BS.tire}"/>`;
  b += `<rect x="-160" y="-420" width="320" height="390" rx="34" fill="${BS.body}" stroke="${BS.line}" stroke-width="8"/><rect x="-156" y="-170" width="312" height="50" fill="${BS.green}"/>`;
  b += `<rect x="-128" y="-382" width="256" height="170" rx="16" fill="${BS.win}" stroke="${BS.winDk}" stroke-width="5"/>`;
  b += `<circle cx="-112" cy="-84" r="18" fill="#ffd95e" stroke="${BS.line}" stroke-width="4"/><circle cx="112" cy="-84" r="18" fill="#ffd95e" stroke="${BS.line}" stroke-width="4"/>`;
  b += `<rect x="-190" y="-350" width="26" height="56" rx="8" fill="${BS.line}"/><rect x="164" y="-350" width="26" height="56" rx="8" fill="${BS.line}"/>`;
  return b;
}
// プシューの けむり（空気）
function puff(x, y, s, o, label = '') {
  if (o <= 0.01) return '';
  return g(cloud(0, 0, 1, '#ffffff', 0.95) + `<ellipse cx="0" cy="0" rx="124" ry="48" fill="none" stroke="${BS.air}" stroke-width="5" opacity="0.5"/>` +
    (label ? text(0, -6, label, { size: 50, w: 900, fill: BS.airDk }) : ''), { x, y, s, o });
}
// まち
function street(t, scroll = 0) {
  let b = `<rect width="1920" height="1080" fill="${BS.sky}"/>`;
  const ox = -(scroll % 640);
  for (let i = -1; i < 5; i++) { const x = ox + i * 640; b += house(x + 140, 770, 1.9) + tree(x + 420, 770, 1.6) + house(x + 560, 770, 1.5, '#e8dcc0', '#5f84a8'); }
  b += `<rect y="762" width="1920" height="50" fill="${BS.walk}"/><rect y="806" width="1920" height="274" fill="${BS.road}"/><rect y="806" width="1920" height="8" fill="${BS.roadDk}"/>`;
  for (let i = -1; i < 9; i++) b += `<rect x="${F1(-((scroll * 1.0) % 260) + i * 260)}" y="960" width="130" height="12" fill="#e9e6dc" opacity="0.8"/>`;
  return b;
}
const busStop = (x, y = 790) => `<rect x="${x - 7}" y="${y - 330}" width="14" height="330" fill="${BS.metalDk}"/><circle cx="${x}" cy="${y - 360}" r="56" fill="#fff" stroke="${C.blueUi}" stroke-width="10"/>` + text(x, y - 358, 'バス', { size: 36, w: 900, fill: C.blueUi }) + `<rect x="${x - 40}" y="${y - 286}" width="80" height="100" rx="8" fill="#fff" stroke="${BS.metalDk}" stroke-width="5"/>`;
// ブレーキの しくみ（air: 1=空気いっぱい・ばねは ちぢむ → 0=空気なし・ばねが のびて タイヤを おさえる）
const BD = { x0: 250, x1: 850, y0: 230, y1: 500, wx: 1380, wr: 196 };
function brakeDia(t, air, { ang = 0, leak = 0 } = {}) {
  const cy = (BD.y0 + BD.y1) / 2, xp = lerp(700, 460, air), padR = BD.wx - BD.wr - 700 + xp;
  let b = `<rect x="${BD.x0}" y="${BD.y0}" width="${BD.x1 - BD.x0}" height="${BD.y1 - BD.y0}" rx="26" fill="#f4f1ea" stroke="${BS.metalDk}" stroke-width="12"/>`;
  b += `<rect x="770" y="${BD.y0 - 56}" width="44" height="60" fill="#f4f1ea" stroke="${BS.metalDk}" stroke-width="10"/>`;
  // 空気
  if (air > 0.01) {
    b += `<rect x="${F1(xp + 16)}" y="${BD.y0 + 8}" width="${F1(BD.x1 - 8 - xp - 16)}" height="${BD.y1 - BD.y0 - 16}" rx="18" fill="${BS.air}" opacity="${F1(0.25 + 0.55 * air)}"/>`;
    const n = Math.round(22 * air);
    for (let i = 0; i < n; i++) b += `<circle cx="${F1(lerp(xp + 40, BD.x1 - 34, rnd(i, 11)) + Math.sin(t * 5 + i * 2) * 7)}" cy="${F1(lerp(BD.y0 + 34, BD.y1 - 34, rnd(i, 12)) + Math.cos(t * 4.3 + i * 1.7) * 7)}" r="10" fill="${BS.airDk}" opacity="0.85"/>`;
  }
  // ばね
  let d = `M ${BD.x0 + 10} ${cy}`; const N = 14;
  for (let i = 1; i < N; i++) d += ` L ${F1(lerp(BD.x0 + 10, xp - 14, i / N))} ${cy + (i % 2 ? -1 : 1) * 86}`;
  d += ` L ${F1(xp - 14)} ${cy}`;
  b += `<path d="${d}" fill="none" stroke="${BS.springDk}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BS.spring}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>`;
  // ぼう と おさえる ところ
  b += `<rect x="${F1(xp)}" y="${cy - 16}" width="${F1(padR - xp - 20)}" height="32" fill="${BS.metal}" stroke="${BS.metalDk}" stroke-width="5"/>`;
  b += `<rect x="${F1(xp - 16)}" y="${BD.y0 + 8}" width="32" height="${BD.y1 - BD.y0 - 16}" rx="8" fill="${BS.metalDk}"/>`;
  b += `<rect x="${F1(padR - 40)}" y="${cy - 90}" width="40" height="180" rx="12" fill="${BS.pad}" stroke="#8a3226" stroke-width="5"/>`;
  b += g(wheel(BD.wr, ang), { x: BD.wx, y: cy });
  return b;
}
// まわる かくど（ts で ブレーキ、d 秒で とまる）
const spinAng = (t, ts, d = 0.8, w = 200) => t < ts ? w * t : t < ts + d ? w * (ts + (t - ts) - (t - ts) * (t - ts) / (2 * d)) : w * (ts + d / 2);

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4);
    const GY = 860;
    // バス：左から 来て とまる → また 右へ 走りだす
    const arr = eo(prog(t, c0 - 0.6, cueE(0) - c0 + 0.4)), dep = prog(t, c3 + 0.2, cue(4) - c3 + 1.5), dk = dep * dep;
    const bx = lerp(-500, 820, arr) + dk * 1700;
    let out = street(t) + busStop(1250);
    out += kidShow('B', t, 1720, 806, { s: 0.52, start: c1 + 0.8, n: 0, look: [-6, -2], end: c4 - 0.2, side: 'left' });
    out += bus(bx, GY, 1.0, { spin: bx * 0.95 });
    // とまって プシュー
    const pk = prog(t, c1 + 0.5, 1.6);
    if (pk > 0 && t < c3 + 0.4) out += puff(820 - 150 - pk * 120, GY - 40 - pk * 30, 0.9 + pk * 1.3, win(t, c1 + 0.5, c3 + 0.3, 0.4), 'プシュー');
    // 走りながら プシュ
    [0.45, 0.75].forEach((f, i) => { const st = mid(3, f), k = prog(t, st, 0.9); if (k > 0 && k < 1) out += puff(bx - 260 - k * 80, GY - 40 - k * 20, 0.6 + k * 0.5, 1 - k, 'プシュ'); });
    [[420, 330, 120, -12], [1000, 400, 130, 10], [1500, 300, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${BS.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c4 + 0.4 + i * 0.5, cueE(4) + 0.6, 0.3) });
    });
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BS.greenDk}">バス</tspan>の「<tspan fill="${BS.airDk}">プシュー</tspan>」は、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なんの おと？</text>`, { x: 960, y: 530, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(bus(40, 110, 0.42) + puff(-190, 80, 0.6, 1) + text(250, 20, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 720);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'バスの「プシュー」は、なんの おと？', { size: 58, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['くうきが そとへ でる おと']], ['②', ['エンジンが とまる おと']], ['③', ['タイヤが みちに こすれる おと']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 46))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(bus(20, 60, 0.3) + puff(-130, 40, 0.42, 1), t, cue(0) + 0.6, 1660, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 空気の力で ブレーキ
SCENES.push({
  id: 'air',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + `<rect y="790" width="1920" height="290" fill="#e9dcc3"/>` + topBadge();
    const BX = 700, BY = 790, S = 1.55;
    out += bus(BX, BY, S, { o: 0.4 });
    const wx = [BX - 212 * S, BX + 204 * S], wy = BY - 58 * S, TX = BX - 10, TY = BY - 150;
    // タンクと くだ
    const k0 = prog(t, c0 + 0.4, 0.5);
    let sys = `<path d="M ${TX - 150} ${TY} L ${wx[0]} ${TY} L ${wx[0]} ${wy} M ${TX + 150} ${TY} L ${wx[1]} ${TY} L ${wx[1]} ${wy}" fill="none" stroke="${BS.metalDk}" stroke-width="16" stroke-linejoin="round"/><path d="M ${TX - 150} ${TY} L ${wx[0]} ${TY} L ${wx[0]} ${wy} M ${TX + 150} ${TY} L ${wx[1]} ${TY} L ${wx[1]} ${wy}" fill="none" stroke="${BS.air}" stroke-width="8" stroke-linejoin="round"/>`;
    const pulse = 1 + 0.04 * Math.sin(t * 8) * win(t, c1, cueE(1), 0.3);
    let tank = `<rect x="-160" y="-52" width="320" height="104" rx="52" fill="${BS.air}" stroke="${BS.airDk}" stroke-width="8"/>`;
    for (let i = 0; i < 26; i++) tank += `<circle cx="${F1(-128 + rnd(i, 3) * 256 + Math.sin(t * 6 + i) * 3)}" cy="${F1(-30 + rnd(i, 4) * 60 + Math.cos(t * 5 + i * 2) * 3)}" r="8" fill="${BS.airDk}" opacity="0.85"/>`;
    sys += g(tank, { x: TX, y: TY, s: pulse });
    // 空気が ブレーキへ
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const u = ((t * 0.5 + i / 4) % 1), sx = j ? TX + 150 : TX - 150, L1 = Math.abs(wx[j] - sx), L2 = wy - TY, d = u * (L1 + L2);
      const px = d < L1 ? sx + Math.sign(wx[j] - sx) * d : wx[j], py = d < L1 ? TY : TY + (d - L1);
      sys += `<circle cx="${F1(px)}" cy="${F1(py)}" r="11" fill="#fff" stroke="${BS.airDk}" stroke-width="5" opacity="${F1(prog(t, c0 + 1.0, 0.5))}"/>`;
    }
    wx.forEach(x => { sys += g(`<circle r="${40 + 3 * Math.sin(t * 6)}" fill="${BS.pad}" stroke="#8a3226" stroke-width="6"/>`, { x, y: wy }); });
    out += g(sys, { o: k0 });
    out += tag(TX + 90, TY - 46, 1040, 330, 'くうきの タンク', prog(t, c0 + 1.0, 0.3), { col: BS.airDk });
    out += tag(wx[1] + 30, wy - 30, 1500, 360, 'ブレーキ', prog(t, mid(0, 0.6), 0.3), { col: '#8a3226' });
    out += pop(badge('ぎゅっと おしこめた くうき', { fill: BS.airDk, size: 44 }), t, c1 + 0.3, 1320, 200, { end: c2 });
    out += pop(badge('エアブレーキ', { fill: C.redUi, size: 60, pad: 50 }), t, c2 + 0.4, 1320, 200);
    out += kidShow('K', t, 1700, 860, { s: 0.74, start: cue(3) - 0.5, n: 0 });
    return out;
  },
});

// 4. とまって プシュー は 駐車ブレーキ
SCENES.push({
  id: 'park',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    const GY = 860, BX = 760;
    let out = street(t) + busStop(1520) + bus(BX, GY, 1.1);
    for (let i = 0; i < 3; i++) { const st = c0 + 0.5 + i * 0.5, k = prog(t, st, 2.6); if (k > 0) out += puff(BX - 170 - k * (160 + i * 60), GY - 40 - k * (20 + i * 26), 0.7 + k * (1.0 + i * 0.25), Math.min(1, k * 4) * (1 - prog(t, cueE(0) + 0.2, 0.6)), i === 0 ? 'プシュー' : ''); }
    out += pop(text(0, 0, 'プシュー', { size: 110, w: 900, fill: BS.airDk, extra: `stroke="#fff" stroke-width="20" paint-order="stroke"` }), t, c0 + 0.7, 420, 330, { end: c1 });
    out += pop(g(`<circle r="62" fill="${C.red}" stroke="#fff" stroke-width="10"/>` + text(0, 4, 'P', { size: 84, w: 900, fill: '#fff', ls: 0 })), t, c1 + 0.6, 400, 230);
    out += pop(badge('ちゅうしゃブレーキ', { fill: C.redUi, size: 52, pad: 44 }), t, mid(1, 0.35), 780, 180);
    out += pop(badge('とめて おく ための ブレーキ', { fill: C.blueUi, size: 40 }), t, mid(1, 0.2), 780, 285);
    out += pop(badge('…を かけた ときの おと、と かんがえられて いる', { fill: C.ochre, size: 34 }), t, mid(1, 0.7), 900, 385);
    return out;
  },
});

// 5. 空気が ぬけて、ばねが のびる
SCENES.push({
  id: 'spring',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = roomBg() + topBadge();
    const rel = mid(3, 0.55), air = 1 - eio(prog(t, rel, 1.4)), stopT = rel + 1.1;
    const dk = prog(t, 0.3, 0.5);
    let d = brakeDia(t, air, { ang: spinAng(t, stopT) });
    // ぬける 空気
    const lk = win(t, rel, rel + 2.0, 0.3);
    if (lk > 0) { for (let i = 0; i < 7; i++) { const u = ((t - rel) * 0.9 + i / 7) % 1; d += `<circle cx="${F1(792 + Math.sin(i * 2.1) * 26 * u)}" cy="${F1(170 - u * 120)}" r="${F1(10 + u * 8)}" fill="${BS.air}" stroke="${BS.airDk}" stroke-width="4" opacity="${F1(lk * (1 - u))}"/>`; }
      d += puff(980, 130, 0.9, lk, 'プシュー'); }
    out += g(d, { o: dk });
    const cy = (BD.y0 + BD.y1) / 2;
    out += tag(380, cy + 80, 420, 640, 'ばね', win(t, c1 + 0.5, cue(5) - 0.5, 0.3), { col: BS.springDk, size: 48 });
    out += tag(760, cy + 90, 800, 640, 'くうき', win(t, c2 + 0.6, rel + 1.2, 0.3), { col: BS.airDk, size: 48 });
    out += tag(BD.wx, cy + BD.wr - 20, BD.wx, 680, 'タイヤ', win(t, c1 + 0.9, 1e9, 0.3), { col: BS.tire, size: 44 });
    out += pop(badge('どうして ブレーキが かかるの？', { fill: C.ochre, size: 44 }), t, 0.8, 1000, 780, { end: c1 });
    out += pop(badge('はしって いる あいだ：くうきが ばねを おしこめる', { fill: BS.airDk, size: 38 }), t, c2 + 0.5, 1000, 780, { end: c3 });
    out += pop(badge('くうきが ぬける', { fill: BS.airDk, size: 44 }), t, rel, 1000, 780, { end: c4 });
    out += pop(badge('ばねが のびて、タイヤを とめる', { fill: BS.springDk, size: 44 }), t, mid(4, 0.3), 1000, 780);
    if (t > stopT + 0.9) out += pop(text(0, 0, 'ストップ！', { size: 70, w: 900, fill: C.red, extra: `stroke="${BS.room}" stroke-width="14" paint-order="stroke"` }), t, Math.max(stopT + 0.9, mid(4, 0.5)), 1380, 108);
    out += kidShow('S', t, 120, 860, { s: 0.38, start: cue(5) - 0.5, n: 0, side: 'right' });
    return out;
  },
});

// 6. 空気が なくなっても
SCENES.push({
  id: 'empty',
  draw(t) {
    const c0 = cue(0);
    let out = roomBg() + topBadge();
    const l0 = mid(0, 0.25), air = 1 - eio(prog(t, l0, Math.max(2.0, (cueE(0) - c0) * 0.4))), stopT = l0 + Math.max(2.0, (cueE(0) - c0) * 0.4) * 0.8;
    let d = brakeDia(t, air, { ang: spinAng(t, stopT) });
    // もれる 空気（ひびから）
    const lk = win(t, l0, stopT + 0.6, 0.3);
    d += `<path d="M 700 ${BD.y1 - 4} l 14 16 l -18 14 l 16 16" fill="none" stroke="${C.red}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${F1(prog(t, l0 - 0.3, 0.3))}"/>`;
    if (lk > 0) for (let i = 0; i < 6; i++) { const u = ((t - l0) * 0.7 + i / 6) % 1; d += `<circle cx="${F1(706 + Math.sin(i * 2.1) * 30 * u)}" cy="${F1(BD.y1 + 40 + u * 110)}" r="${F1(9 + u * 7)}" fill="${BS.air}" stroke="${BS.airDk}" stroke-width="4" opacity="${F1(lk * (1 - u))}"/>`; }
    out += g(d, { o: prog(t, 0.2, 0.4) });
    out += pop(badge('くうきが もれて なくなっても…', { fill: BS.airDk, size: 44 }), t, l0 - 0.2, 1000, 780, { end: stopT + 0.5 });
    out += pop(badge('ばねの ちからで、じどうで ブレーキ', { fill: BS.springDk, size: 46 }), t, stopT + 0.6, 1000, 780);
    return out;
  },
});

// 7. 走っているときの プシュ
SCENES.push({
  id: 'pedal',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const GY = 860, BX = 640, sc = t * 330;
    let out = street(t, sc) + bus(BX, GY, 1.0, { spin: sc * 0.95 });
    const lift = mid(2, 0.3), pts = [mid(0, 0.55), mid(0, 0.85), mid(2, 0.62)];
    pts.forEach(st => { const k = prog(t, st, 1.0); if (k > 0 && k < 1) out += puff(BX - 250 - k * 260, GY - 40 - k * 30, 0.6 + k * 0.5, 1 - k, 'プシュ'); });
    // 足と ペダル
    const ik = prog(t, c1 - 0.2, 0.5);
    if (ik > 0) {
      const press = eio(prog(t, c1 + 0.5, 0.5)) * (1 - eio(prog(t, lift, 0.5)));
      const lk = eio(prog(t, lift, 0.5)), ap = lerp(40, 14, press), as = ap + lk * 14, HX = -150, HY = 130;
      const rad = as * Math.PI / 180, ax = HX + Math.cos(rad) * 30 + Math.sin(rad) * -80, ay = HY - lk * 16 - Math.sin(rad) * 30 + Math.cos(rad) * -80;
      let p = card(600, 440) + `<defs><clipPath id="pdc"><rect x="-292" y="-212" width="584" height="424" rx="20"/></clipPath></defs><g clip-path="url(#pdc)">`;
      p += `<line x1="-250" y1="-330" x2="${F1(ax)}" y2="${F1(ay)}" stroke="#4a6fa5" stroke-width="78" stroke-linecap="round"/>`;
      p += `<rect x="-260" y="${HY + 14}" width="520" height="16" rx="8" fill="${BS.metalDk}"/>`;
      p += g(`<rect x="-10" y="-13" width="250" height="26" rx="13" fill="${BS.tire}"/>`, { x: HX, y: HY, r: -ap });
      p += g(`<path d="M 0 -14 L 216 -14 Q 236 -50 190 -64 L 96 -80 Q 60 -128 14 -116 Q -10 -70 0 -14 Z" fill="#6b4a2f" stroke="#3f2a18" stroke-width="6" stroke-linejoin="round"/>`, { x: HX, y: HY - lk * 16, r: -as });
      p += `</g>` + ctext(0, 186, 'あしで ふむ ブレーキ', { size: 36, w: 900, fill: C.redUi });
      if (t > lift) p += pop(arrow2(190, 20, 190, -90, C.ochre, 14) + ctext(190, 66, 'はなす', { size: 36, w: 900, fill: C.ochre }), t, lift, 0, 0);
      out += g(p, { x: 1440, y: 360, o: ik });
    }
    out += pop(badge('ブレーキを ゆるめると、つかった くうきが でる', { fill: BS.airDk, size: 38 }), t, mid(2, 0.5), 640, 300);
    out += pop(text(0, 0, 'プシュ、プシュ', { size: 84, w: 900, fill: BS.airDk, extra: `stroke="#fff" stroke-width="18" paint-order="stroke"` }), t, c0 + 0.8, 600, 300, { end: c1 });
    return out;
  },
});

// 8. 音の 大きさ
SCENES.push({
  id: 'noise',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = roomBg() + topBadge();
    out += pop(card(700, 520) + bus(50, 150, 0.66) + puff(-210, 100, 1.0 + 0.06 * Math.sin(t * 8), 1, 'プシュー'), t, c0 + 0.2, 480, 440);
    out += pop(badge('いちばん おおきい とき 94.3デシベル', { fill: BS.airDk, size: 36 }), t, mid(1, 0.2), 480, 765);
    out += pop(text(0, 0, '＝', { size: 110, w: 900, fill: C.ochre }) + ctext(0, 84, 'おなじ くらい', { size: 36, w: 900, fill: C.ochre }), t, mid(1, 0.45), 960, 420);
    // 高架と 電車
    const k = prog(t, mid(1, 0.5), 0.5);
    if (k > 0) {
      const tx = ((t * 260) % 1100) - 550;
      let v = card(700, 520) + `<defs><clipPath id="nzc"><rect x="-340" y="-250" width="680" height="500"/></clipPath></defs><g clip-path="url(#nzc)">`;
      v += g(`<rect x="-200" y="-110" width="400" height="104" rx="20" fill="#f2c14e" stroke="${BS.line}" stroke-width="6"/>` + [0, 1, 2, 3].map(i => `<rect x="${-172 + i * 90}" y="-90" width="68" height="44" rx="8" fill="${BS.win}" stroke="${BS.winDk}" stroke-width="4"/>`).join('') + `<rect x="-200" y="-34" width="400" height="14" fill="${C.redUi}"/>`, { x: tx, y: -66 });
      v += `</g><rect x="-340" y="-70" width="680" height="44" fill="#b8b4aa" stroke="${BS.line}" stroke-width="6"/><rect x="-230" y="-26" width="60" height="230" fill="#c9c5bb" stroke="${BS.line}" stroke-width="6"/><rect x="170" y="-26" width="60" height="230" fill="#c9c5bb" stroke="${BS.line}" stroke-width="6"/><rect x="-340" y="200" width="680" height="12" fill="${BS.roadDk}"/>`;
      v += g(kidFace(t, { mouth: 'o' }), { x: 0, y: 130, s: 0.42 });
      for (let i = 0; i < 3; i++) v += `<path d="M ${-70 - i * 26} ${10 + i * 4} Q 0 ${46 + i * 18} ${70 + i * 26} ${10 + i * 4}" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round" opacity="${F1(0.4 + 0.5 * Math.abs(Math.sin(t * 6 + i)))}"/>`;
      out += g(v, { x: 1440, y: 440, o: k, s: lerp(0.9, 1, eo(k)) });
      out += pop(badge('でんしゃが とおる こうかの した', { fill: C.blueUi, size: 36 }), t, mid(1, 0.6), 1440, 765);
    }
    return out;
  },
});

// 9. ドアや 車体の かたむきにも 空気
SCENES.push({
  id: 'door',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + `<rect y="790" width="1920" height="290" fill="#e9dcc3"/>` + topBadge();
    out += pop(badge('おしこめた くうきを、ほかの ことにも つかう', { fill: BS.airDk, size: 42 }), t, c0 + 0.5, 1040, 180);
    // ドア
    const dk = eio(prog(t, c1 + 0.4, 1.0));
    out += pop(bus(0, 0, 0.95, { door: dk }), t, 0.3, 540, 790);
    if (t > c1 + 0.3) out += puff(540 + 290, 470 - prog(t, c1 + 0.3, 1.2) * 40, 0.55, win(t, c1 + 0.3, c1 + 1.8, 0.3), 'プシュ');
    out += pop(badge('ドアの あけしめ', { fill: C.accent, size: 44 }), t, c1 + 0.2, 540, 330);
    // 車体を かたむける
    const k2 = prog(t, c2 - 0.3, 0.5);
    if (k2 > 0) {
      const tl = eio(prog(t, mid(2, 0.3), 1.2)) * -6;
      let f = `<rect x="-330" y="-40" width="170" height="40" fill="#cfcabd" stroke="${BS.line}" stroke-width="5"/>` + g(busFront(), { x: 60, y: 0, r: tl });
      f += g(arrow2(-140, -330, -140, -230, C.ochre, 14), { o: prog(t, mid(2, 0.3), 0.4) });
      out += g(f, { x: 1440, y: 790, o: k2 });
      out += pop(badge('しゃたいを かたむける', { fill: C.accent, size: 44 }), t, mid(2, 0.3), 1470, 290);
      out += pop(ctext(0, 0, 'ほどう', { size: 30, w: 900, fill: C.muted }), t, c2, 1195, 730);
    }
    return out;
  },
});

// 10. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, L1 = 'くうきが そとへ でる おと', sz = fit(L1, 1040, 56, 900);
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 620;
      a += pop(`<rect x="-110" y="-40" width="220" height="80" rx="40" fill="${BS.air}" stroke="${BS.airDk}" stroke-width="7"/>` + ctext(0, 118, 'くうきで ブレーキを うごかす', { size: 34, w: 900, fill: BS.airDk }), t, 1.8, 470, Y);
      a += g(arrow2(740, Y, 860, Y, C.ochre, 16), { o: prog(t, 2.3, 0.4) });
      a += pop(puff(0, 0, 0.9, 1, 'プシュー') + ctext(0, 118, 'つかった くうきが でる', { size: 34, w: 900, fill: BS.airDk }), t, 2.6, 1180, Y);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`, wr = g(warnIcon, { s: 0.62 });
      const items = [
        [dot(C.blueUi), 'とまる とき・はしりだす とき・ドアが あく ときの おとを きく', C.ink, cue(1)],
        [dot(C.accent), 'のりおりの とき、しゃたいが かたむくか みる', C.ink, cue(2)],
        [wr, 'バスが とまるまで、せきを たたない', C.red, cue(3)],
        [wr, 'バスていでは、バスに ちかづきすぎない', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 120, 320 + i * 110); });
      const PX = 1580, PY = 500, W = 500;
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(card(W, 500, { fill: BS.room }) + bus(40, 150, 0.5) + puff(-150, 110, 0.55, 0.6 + 0.4 * Math.sin(t * 3), '') + g(`<path d="M -30 10 Q -44 -50 0 -54 Q 44 -50 30 0 Q 22 30 6 40 Q -2 60 -22 50" fill="${SKIN}" stroke="${SKIN_DK}" stroke-width="7" stroke-linejoin="round"/>`, { x: -130, y: -130, s: 1.2 }) + ctext(40, -130, 'きいて みよう', { size: 36, w: 900, fill: C.blueUi }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(card(W, 500, { fill: BS.room }) + `<rect x="-230" y="150" width="120" height="30" fill="#cfcabd" stroke="${BS.line}" stroke-width="5"/>` + g(busFront(), { x: 40, y: 180, s: 0.8, r: -6 * eio(prog(t, cue(2) + 0.8, 1.2)) }), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(W, 500, { fill: BS.room }) + `<rect x="-120" y="-150" width="60" height="330" rx="24" fill="${BS.green}" stroke="${BS.greenDk}" stroke-width="6"/><rect x="-120" y="110" width="250" height="70" rx="24" fill="${BS.green}" stroke="${BS.greenDk}" stroke-width="6"/>` + `<rect x="-50" y="0" width="140" height="120" rx="40" fill="#f2b84b"/>` + g(kidFace(t), { x: 20, y: -70, s: 0.56 }) + ctext(20, -200, 'すわって まつ', { size: 36, w: 900, fill: C.red }), { x: PX, y: PY, o: p3 });
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(card(W, 500, { fill: BS.room }) + `<rect x="-250" y="150" width="500" height="14" fill="${BS.roadDk}"/>` + bus(-98, 150, 0.4) + `<line x1="60" y1="-60" x2="60" y2="150" stroke="${C.red}" stroke-width="8" stroke-dasharray="16 12"/>` + g(kidFace(t), { x: 160, y: 20, s: 0.36 }) + `<rect x="130" y="70" width="60" height="80" rx="24" fill="#e8553f"/>` + g(arrow2(120, -110, 0, -110, C.red, 10) + arrow2(0, -110, 120, -110, C.red, 10), {}) + ctext(60, -170, 'はなれて まつ', { size: 36, w: 900, fill: C.red }), { x: PX, y: PY, o: p4 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「バスが とまると「プシュー」って いうのは、なんの おと？」へ ／ 出典は 概要欄に';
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
