// ---------- この動画の道具 ----------
const NC = { skin: '#f6d6bd', skinD: '#e0ac8c', nose: '#efc3a4', hole: '#5b4636', hair: '#4b3226', cheek: '#f2a99a',
  fold: '#f9c3cc', foldD: '#ea5a72', foldL: '#d9607a', blood: '#c8283c', air: '#3fa7e6', airBg: '#e6f5fc', wall: '#f2c7ce',
  a: '#2f86d8', b: '#f08a24', ok: '#3aa856' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const zzz = (x, y, t, o = 1, col = '#9db4d6', s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.4 + i / 3) % 1; return `<text x="${(x + u * 60 * s + Math.sin(u * 6 + i) * 8).toFixed(1)}" y="${(y - u * 90 * s).toFixed(1)}" font-size="${((30 + u * 34) * s).toFixed(1)}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');
// かわりばんこ：0〜1 を行ったり来たり（なめらかに切りかわる）
const altK = (t, sp = 1.3) => 0.5 + 0.5 * Math.tanh(2.6 * Math.sin(t * sp));
// 鼻から出る息（下向き）。k = いきおい 0〜1
function puff(x, y, k, t) {
  if (k <= 0.02) return '';
  const n = 4 + Math.round(k * 7), L = 50 + 190 * k; let o = '';
  for (let i = 0; i < n; i++) {
    const u = (t * (0.7 + 0.6 * k) + i / n + rnd(i, 4) * 0.2) % 1, dir = (rnd(i, 9) - 0.5) * (0.5 + 0.9 * k);
    const yy = y + u * L, xx = x + dir * (14 + u * L * 0.9), h = 30 + 50 * k, w = 6 + 4 * k, op = (Math.sin(Math.PI * u) * Math.min(1, k * 4)).toFixed(2);
    const xy = `x1="${xx.toFixed(1)}" y1="${yy.toFixed(1)}" x2="${(xx + dir * h * 0.9).toFixed(1)}" y2="${(yy + h).toFixed(1)}" stroke-linecap="round" opacity="${op}"`;
    o += `<line ${xy} stroke="#62b9ec" stroke-width="${w + 7}"/><line ${xy} stroke="#f2faff" stroke-width="${w}"/>`;
  }
  return o;
}
// 風のしるし（k が大きいほど 長く 3本）
const windIcon = (k, col) => [-22, 0, 22].map((y, i) => { const w = 34 + 76 * k; return `<path d="M -50 ${y} q ${w / 4} -12 ${w / 2} 0 t ${w / 2} 0" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="${i === 1 || k > 0.5 ? 1 : 0}"/>`; }).join('');
// 指（先が 0,0。ang で向きを変える）
const fingerG = ang => `<g transform="rotate(${ang})"><rect x="-30" y="-6" width="60" height="340" rx="30" fill="${NC.skin}" stroke="${NC.skinD}" stroke-width="5"/><rect x="-17" y="4" width="34" height="40" rx="14" fill="#fdeee6" stroke="${NC.skinD}" stroke-width="3"/></g>`;
// 鼻だけ（正面。中心 0,0、幅100くらい）。lk, rk = 左右の穴の通りやすさ 0〜1。tags で下に色のしるし
const NOSE_D = 'M -15 -60 Q -20 -10 -48 12 Q -66 40 -38 52 Q -18 60 0 54 Q 18 60 38 52 Q 66 40 48 12 Q 20 -10 15 -60 Q 0 -72 -15 -60 Z';
function nosePair(lk, rk, { tags = false, fill = NC.nose } = {}) {
  let o = `<path d="${NOSE_D}" fill="${fill}" stroke="${NC.skinD}" stroke-width="4" stroke-linejoin="round"/>`;
  [[-25, lk, NC.a], [25, rk, NC.b]].forEach(([x, k, col]) => {
    o += `<ellipse cx="${x}" cy="34" rx="${5 + 8 * k}" ry="${3.5 + 5.5 * k}" fill="${NC.hole}"/>`;
    if (tags) o += `<circle cx="${x * 3.1}" cy="34" r="${7 + 4 * k}" fill="${col}" opacity="${0.3 + 0.7 * k}"/>`;
  });
  return o;
}
// 大きな顔（正面。中心 0,0、半径300）。pl, pr = 左右の穴から出る息、fl, fr = 左右を指でおさえるぐあい
function faceBig(t, { lk = 0.7, rk = 0.7, eyes = 'open', pl = 0, pr = 0, fl = 0, fr = 0 } = {}) {
  const blink = eyes === 'open' && [1.3, 4.1, 7.4, 10.2, 13.7, 17.5, 21.3, 26.0, 30.5].some(b => t > b && t < b + 0.13);
  let o = `<circle cx="0" cy="-24" r="322" fill="${NC.hair}"/><circle cx="-296" cy="24" r="46" fill="${NC.skin}"/><circle cx="296" cy="24" r="46" fill="${NC.skin}"/><circle r="300" fill="${NC.skin}"/>`;
  o += `<path d="M -294 -60 Q -270 -300 0 -306 Q 270 -300 294 -60 Q 160 -200 0 -180 Q -160 -200 -294 -60 Z" fill="${NC.hair}"/>`;
  [-1, 1].forEach(sd => {
    const x = sd * 118, y = -40;
    if (eyes === 'closed' || blink) o += `<path d="M ${x - 26} ${y} Q ${x} ${y + 16} ${x + 26} ${y}" fill="none" stroke="${NC.hole}" stroke-width="9" stroke-linecap="round"/>`;
    else o += `<ellipse cx="${x}" cy="${y}" rx="21" ry="28" fill="${NC.hole}"/><circle cx="${x + 7}" cy="${y - 11}" r="8" fill="#fff"/>`;
    o += `<ellipse cx="${sd * 196}" cy="96" rx="50" ry="32" fill="${NC.cheek}" opacity="0.6"/>`;
  });
  o += `<path d="M -44 200 Q 0 232 44 200" fill="none" stroke="${NC.hole}" stroke-width="9" stroke-linecap="round"/>`;
  o += `<g transform="translate(0 58) scale(1.3)">${nosePair(lk * (1 - fl * 0.9), rk * (1 - fr * 0.9), { fill: '#f1c9ab' })}</g>`;
  o += puff(-32, 122, pl, t) + puff(32, 122, pr, t);
  [[-1, fl], [1, fr]].forEach(([sd, k]) => {
    if (k > 0.01) o += g(fingerG(sd * -42), { x: sd * (74 + (1 - k) * 250), y: 110 + (1 - k) * 280, o: Math.min(1, k * 2.5) });
  });
  return o;
}
// 鼻の奥のようす（中心 0,0、620×480）。左右の通り道と、外がわのかべから ふくらむ ひだ。kl, kr = ひだの ふくらみ 0〜1
const foldRx = k => 60 + 165 * k;
function noseInside(id, kl, kr, t, { label = true, rot = 0 } = {}) {
  const W = 620, H = 480;
  let o = `<rect x="${-W / 2 - 22}" y="${-H / 2 - 22}" width="${W + 44}" height="${H + 44}" rx="56" fill="${NC.skin}" stroke="${NC.skinD}" stroke-width="8" filter="url(#shadow)"/>`;
  o += `<rect x="-20" y="${-H / 2}" width="40" height="${H}" fill="${NC.wall}"/>`;
  [[-1, kl], [1, kr]].forEach(([sd, k], n) => {
    const x0 = sd < 0 ? -295 : 20, rx = foldRx(k), ry = 150 + 50 * k, ex = sd * 295;
    o += `<clipPath id="${id}${n}"><rect x="${x0}" y="${-H / 2}" width="275" height="${H}" rx="26"/></clipPath><g clip-path="url(#${id}${n})"><rect x="${x0}" y="${-H / 2}" width="275" height="${H}" fill="${NC.airBg}"/>`;
    // 空気（下から上へ）
    const gap = 275 - rx, na = 2 + Math.round(9 * (1 - k)), gx = sd * (20 + gap / 2);
    for (let i = 0; i < na; i++) {
      const u = (t * (0.22 + 0.5 * (1 - k)) + i / na + rnd(i + n * 20, 2) * 0.3) % 1, x = gx + (rnd(i + n * 20, 6) - 0.5) * Math.max(gap - 44, 4), y = lerp(250, -250, u);
      o += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 30).toFixed(1)}" stroke="${NC.air}" stroke-width="10" stroke-linecap="round" opacity="${Math.pow(Math.sin(Math.PI * u), 0.5).toFixed(2)}"/>`;
    }
    // ひだ（血がたまると 赤く ふくらむ）
    o += `<ellipse cx="${ex}" cy="0" rx="${rx}" ry="${ry}" fill="${mix(NC.fold, NC.foldD, clamp(k * 1.05))}" stroke="${NC.foldL}" stroke-width="7"/>`;
    for (let j = 0; j < 8; j++) {
      const a = clamp(k * 9 - j);
      if (a > 0) { const bx = ex - sd * rx * (0.16 + 0.56 * rnd(j, 12 + n)), by = (j % 2 ? 1 : -1) * (52 + 70 * rnd(j, 15 + n)); o += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${13 * a}" fill="${NC.blood}"/><circle cx="${(bx - 4).toFixed(1)}" cy="${(by - 4).toFixed(1)}" r="${4 * a}" fill="#fff" opacity="0.5"/>`; }
    }
    o += `</g><rect x="${x0}" y="${-H / 2}" width="275" height="${H}" rx="26" fill="none" stroke="${NC.skinD}" stroke-width="6"/>`;
    o += `<g transform="translate(${ex - sd * Math.max(rx * 0.5, 48)} 0) rotate(${-rot})">${text(0, 2, 'ひだ', { size: 38, w: 900, fill: '#fff', extra: `stroke="${NC.foldL}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"` })}</g>`;
  });
  if (label) o += text(-58, 272, 'くうき', { size: 30, w: 900, fill: NC.a, anchor: 'end' }) + `<path d="M -40 284 V 262 M -50 271 L -40 259 L -30 271" fill="none" stroke="${NC.a}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return o;
}
// 時計（中心 0,0、半径 r）。p が進むと針が回る
const clockG = (r, p) => `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="${r * 0.12}"/>` + [0, 1, 2, 3].map(i => `<line x1="0" y1="${-r * 0.82}" x2="0" y2="${-r * 0.7}" stroke="${C.muted}" stroke-width="${r * 0.07}" transform="rotate(${i * 90})"/>`).join('') +
  `<line x1="0" y1="0" x2="0" y2="${-r * 0.42}" stroke="${C.ink}" stroke-width="${r * 0.12}" stroke-linecap="round" transform="rotate(${p * 60})"/><line x1="0" y1="0" x2="0" y2="${-r * 0.66}" stroke="${C.redUi}" stroke-width="${r * 0.08}" stroke-linecap="round" transform="rotate(${p * 720})"/><circle r="${r * 0.09}" fill="${C.ink}"/>`;
const sunG = (r = 30) => Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${-r * 1.35}" x2="0" y2="${-r * 1.75}" stroke="${C.yellow}" stroke-width="${r * 0.22}" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('') + `<circle r="${r}" fill="${C.yellow}"/>`;
const moonG = (s = 1) => `<g transform="scale(${s})"><path d="M 12 -30 A 31 31 0 1 0 12 30 A 24 24 0 1 1 12 -30 Z" fill="#f2c94c"/></g>`;
// 鏡（中心 0,0）
const mirrorG = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="34" fill="#dcecf4" stroke="${C.ochre}" stroke-width="16" filter="url(#shadow)"/><path d="M ${-w / 2 + 44} ${-h / 2 + 96} L ${-w / 2 + 110} ${-h / 2 + 38} M ${-w / 2 + 44} ${-h / 2 + 150} L ${-w / 2 + 160} ${-h / 2 + 40}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`;
const fogG = k => k <= 0.02 ? '' : `<ellipse rx="${70 * k}" ry="${50 * k}" fill="#fff" opacity="0.92" filter="url(#soft)"/><ellipse rx="${58 * k}" ry="${40 * k}" fill="#fff" opacity="0.9"/>`;
// 通りやすいほう・つまるほうのラベル（k = その側の ひだの ふくらみ）
const passLabel = (k, x, y, size = 40) => g(badge('よく とおる', { fill: NC.a, size }), { x, y, o: clamp((0.5 - k) * 5) }) + g(badge('すこし つまる', { fill: C.ochre, size }), { x, y, o: clamp((k - 0.6) * 5) });

// 1. つかみ：片方ずつ息を出すと、通りやすさがちがう
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const X = 520, Y = 480, S = 0.95, L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2);
    const p1 = cue(1) + L1 * 0.12, sw = cue(2) + 0.1, off = cue(4) - 0.2;
    const fr = eo(prog(t, p1, 0.6)) * (1 - eo(prog(t, sw, 0.35))), fl = eo(prog(t, sw + 0.35, 0.45)) * (1 - eo(prog(t, off, 0.5)));
    const pl = 0.95 * win(t, cue(1) + L1 * 0.55, sw - 0.1, 0.3), pr = 0.28 * win(t, sw + 0.9, off, 0.3);
    const alt = prog(t, cue(5) - 0.2, 0.5), ak = altK(NOW.t, 1.5);
    out += pop(faceBig(NOW.t, { lk: lerp(0.9, lerp(0.2, 0.95, ak), alt), rk: lerp(0.35, lerp(0.95, 0.2, ak), alt), pl, pr, fl, fr }), t, 0.2, X, Y, { d: 0.5, s: S });
    // 2つの穴
    const rO = win(t, cue(0) + L0 * 0.4, cue(1) + 0.3, 0.3);
    if (rO > 0) {
      const pu = 1 + 0.08 * Math.sin(NOW.t * 6);
      [[-1, NC.a], [1, NC.b]].forEach(([sd, col]) => { out += g(`<circle r="${27 * pu}" fill="none" stroke="${col}" stroke-width="8"/>`, { x: X + sd * 33 * S, y: Y + 102 * S, o: rO }); });
      out += g(text(0, 0, 'はなの あなは ふたつ', { size: 68, w: 900 }), { x: 1330, y: 440, o: rO, s: lerp(0.9, 1, eo(prog(t, cue(0) + L0 * 0.4, 0.4))) });
    }
    // くらべる
    const cO = 1 - prog(t, cue(5) - 0.6, 0.4);
    if (cO > 0) {
      const row = (k, col, s) => card(700, 170) + g(windIcon(k, col), { x: -250 }) + text(-110, 2, s, { size: 58, w: 900, anchor: 'start' });
      let c = pop(row(1, NC.a, 'よく とおる'), t, cue(1) + L1 * 0.72, 1330, 300);
      c += pop(row(0.15, NC.b, 'とおりにくい'), t, cue(2) + L2 * 0.5, 1330, 510);
      c += pop(text(0, 0, 'かぜの せいとは かぎらない', { size: 52, w: 900, fill: C.redUi }), t, cue(4) + 0.4, 1290, 690);
      out += g(c, { o: cO });
    }
    out += kidShow('B', t, 1740, 1040, { s: 0.5, start: cue(3) - 0.5, n: 0, side: 'left', end: cue(5) - 0.4 });
    // かわりばんこ？
    if (alt > 0) {
      out += pop(nosePair(lerp(0.2, 0.95, ak), lerp(0.95, 0.2, ak), { tags: true }), t, cue(5) + 0.1, 1330, 360, { s: 3.2 });
      out += pop(text(0, 0, 'かわりばんこ？', { size: 92, w: 900 }), t, cue(5) + (cueE(5) - cue(5)) * 0.45, 1330, 690);
    }
    // 題名
    const t0 = cueE(5) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      const T = (y, inner, st2) => g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st2, 0.4), s: lerp(0.94, 1, eo(prog(t, st2, 0.6))) });
      out += T(400, `はなの あなって、`, t0 + 0.6);
      out += T(560, `<tspan fill="${NC.a}">かわり</tspan><tspan fill="${NC.b}">ばんこ</tspan>に つまって いるの？`, t0 + 1.1);
      out += pop(nosePair(lerp(0.2, 0.95, ak), lerp(0.95, 0.2, ak), { tags: true }), t, t0 + 1.8, 960, 770, { s: 1.9 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'はなの あなの とおりやすさは？', { size: 64, w: 900 }), t, 0.3, 820, 215);
    const opts = [['①', 'かわりばんこに かわる'], ['②', 'いつも おなじ'], ['③', 'みぎが いつも よく とおる']];
    const ak = altK(NOW.t, 2.2);
    const Z = [nosePair(lerp(0.15, 1, ak), lerp(1, 0.15, ak)), nosePair(0.75, 0.75), nosePair(0.15, 1)];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }) + g(Z[i], { x: 490, y: 4, s: 1.05 }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.8)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1710, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 鼻の奥のひだが、血をためてふくらむ
SCENES.push({
  id: 'swell',
  draw(t) {
    let out = paperBg() + topBadge();
    const DX = 930, DY = 460, FX = 290, FY = 450, FS = 0.5, L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2);
    const kr = lerp(0.25, 0.9, eio(prog(t, cue(1) + 0.6, L1 * 0.75))), kl = 0.25;
    const pf = prog(t, cue(3) + 0.2, 0.6);
    out += pop(faceBig(NOW.t, { lk: 0.9, rk: lerp(0.9, 0.25, (kr - 0.25) / 0.65), pl: 0.8 * pf, pr: 0.2 * pf }), t, 0.2, FX, FY, { d: 0.5, s: FS });
    // のぞく
    const zk = prog(t, cue(0) + 0.3, 0.5);
    if (zk > 0) {
      const nx = FX, ny = FY + 82 * FS;
      out += g(`<path d="M ${nx + 30} ${ny - 50} L ${DX - 332} ${DY - 250} L ${DX - 332} ${DY + 250} L ${nx + 30} ${ny + 50} Z" fill="${C.blueUi}" opacity="0.1"/><circle cx="${nx}" cy="${ny}" r="62" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: zk });
    }
    out += pop(noseInside('ns', kl, kr, NOW.t), t, cue(0) + 0.5, DX, DY, { d: 0.5 });
    out += pop(badge('はなの おく', { fill: C.blueUi, size: 44 }), t, cue(0) + 0.9, DX, 150);
    // ひだを 目立たせる
    const hO = win(t, cue(0) + (cueE(0) - cue(0)) * 0.5, cue(1) + 0.2, 0.3);
    if (hO > 0) [-1, 1].forEach(sd => { out += g(`<ellipse rx="${86 + 6 * Math.sin(NOW.t * 6)}" ry="210" fill="none" stroke="${C.yellow}" stroke-width="10"/>`, { x: DX + sd * 262, y: DY, o: hO }); });
    // 右の説明
    const arrowD = `<path d="M 0 -22 V 18 M -18 2 L 0 22 L 18 2" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += pop(badge('ちを ためて ふくらむ', { fill: NC.blood, size: 42 }), t, cue(1) + L1 * 0.4, 1590, 300);
    out += pop(arrowD, t, cue(2) + 0.1, 1590, 392);
    out += pop(badge('とおりみちが せまく なる', { fill: C.blueUi, size: 42 }), t, cue(2) + L2 * 0.3, 1590, 484);
    // せまい通り道のしるし
    const gO = win(t, cue(2) + L2 * 0.3, cue(3) - 0.2, 0.3);
    if (gO > 0) {
      const x1 = DX + 20, x2 = DX + 295 - foldRx(kr), pu = 0.65 + 0.35 * Math.sin(NOW.t * 7);
      out += g(`<rect x="${x1 + 3}" y="${DY - 232}" width="${x2 - x1 - 6}" height="464" rx="18" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="22 14" opacity="${pu}"/>`, { o: gO });
    }
    // 通りやすいほう・つまるほう
    out += pop(badge('よく とおる', { fill: NC.a, size: 36 }), t, cue(3) + 0.3, DX - 165, DY + 330);
    out += pop(badge('すこし つまる', { fill: C.ochre, size: 36 }), t, cue(3) + 0.9, DX + 165, DY + 330);
    out += kidShow('S', t, 1770, 1040, { s: 0.44, start: cue(4) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 4. 右と左で、かわりばんこ
SCENES.push({
  id: 'swap',
  draw(t) {
    let out = paperBg() + topBadge();
    const DX = 560, DY = 460, L3 = cueE(3) - cue(3);
    const E = [eio(prog(t, cue(2) + 0.5, 1.8)), eio(prog(t, cue(3) + 0.2, 1.4)), eio(prog(t, cue(3) + L3 * 0.5, 1.4))];
    const p = E[0] - E[1] + E[2], P = E[0] + E[1] + E[2];
    const kl = lerp(0.2, 0.9, p), kr = lerp(0.9, 0.2, p);
    out += pop(noseInside('nw', kl, kr, NOW.t), t, 0.2, DX, DY, { d: 0.5 });
    // 上：しぼむ／ふくらむ
    const up = (k, x) => g(badge('しぼむ', { fill: C.accent, size: 42 }), { x, y: 148, o: clamp((0.5 - k) * 5) }) + g(badge('ふくらむ', { fill: NC.blood, size: 42 }), { x, y: 148, o: clamp((k - 0.6) * 5) });
    out += g(up(kl, DX - 157) + up(kr, DX + 157), { o: prog(t, cue(0) + 0.5, 0.4) });
    out += g(passLabel(kl, DX - 165, DY + 330, 36) + passLabel(kr, DX + 165, DY + 330, 36), { o: prog(t, cue(1) + (cueE(1) - cue(1)) * 0.45, 0.4) });
    // 右：鼻の穴
    const NX = 1470, NY = 350;
    out += pop(nosePair(1 - kl, 1 - kr, { tags: true }), t, cue(0) + 0.3, NX, NY, { s: 2.9 });
    out += g(puff(NX - 72, NY + 136, (1 - kl) * 0.62, NOW.t) + puff(NX + 72, NY + 136, (1 - kr) * 0.62, NOW.t), { o: prog(t, cue(1), 0.4) });
    // 時間がたつと
    out += pop(clockG(64, P * 2), t, cue(2) + 0.1, 1090, 250);
    out += pop(text(0, 0, 'じかんが たつと…', { size: 36, w: 900, fill: C.muted }), t, cue(2) + 0.5, 1090, 352, { end: cue(3) });
    out += pop(text(0, 0, 'かわりばんこ', { size: 88, w: 900 }), t, cue(3) + L3 * 0.5, NX, 780);
    return out;
  },
});

// 5. ひとまわりは およそ2時間、ねむっているあいだは およそ4時間半
SCENES.push({
  id: 'graph',
  draw(t) {
    let out = paperBg() + topBadge();
    const L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2), L3 = cueE(3) - cue(3);
    // 33人
    const pO = 1 - prog(t, cue(2) - 0.7, 0.5);
    if (pO > 0) {
      let a = pop(badge('33にんを まる 1にち しらべた', { fill: C.ochre, size: 48, pad: 40 }), t, cue(0) + 0.3, 960, 180);
      for (let i = 0; i < 33; i++) {
        const x = 310 + (i % 11) * 130, y = 330 + Math.floor(i / 11) * 150, st = cue(0) + 0.7 + (i / 33) * L0 * 0.55;
        const al = prog(t, cue(1) + 0.3 + rnd(i, 3) * L1 * 0.35, 0.3), s = altK(NOW.t + rnd(i, 5) * 9, 1.7);
        const hc = ['#4b3226', '#3a2a22', '#6b4a2f'][i % 3];
        let f = `<circle r="38" fill="${NC.skin}" stroke="${NC.skinD}" stroke-width="3"/><path d="M -38 -2 A 38 38 0 0 1 38 -2 Q 0 -24 -38 -2 Z" fill="${hc}"/><circle cx="-13" cy="2" r="4.5" fill="${NC.hole}"/><circle cx="13" cy="2" r="4.5" fill="${NC.hole}"/><rect x="-13" y="12" width="26" height="12" rx="5" fill="#8d97a3"/><circle cx="0" cy="18" r="3" fill="#bff0c9"/>`;
        f += `<g opacity="${al}"><circle cx="-15" cy="60" r="${8 + 5 * s}" fill="${NC.a}" opacity="${0.25 + 0.75 * s}"/><circle cx="15" cy="60" r="${8 + 5 * (1 - s)}" fill="${NC.b}" opacity="${0.25 + 0.75 * (1 - s)}"/></g>`;
        a += pop(f, t, st, x, y, { d: 0.35 });
      }
      a += pop(text(0, 0, 'ぜんいんが かわりばんこ', { size: 66, w: 900 }), t, cue(1) + L1 * 0.5, 960, 780);
      out += g(a, { o: pO });
    }
    // グラフ
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      const GX0 = 240, XS = 990, GX1 = 1665, CY = 490, A = 105;
      const phi = x => x <= XS ? 2 * Math.PI * (x - GX0) / 300 : 5 * Math.PI + 2 * Math.PI * (x - XS) / 675;
      const head = lerp(lerp(GX0, XS, prog(t, cue(2) + 0.2, L2 - 0.6)), GX1, prog(t, cue(3) + 0.2, L3 - 0.8));
      let b = `<rect x="${GX0}" y="270" width="${XS - GX0}" height="390" fill="#fff3c9"/><rect x="${XS}" y="270" width="${GX1 - XS}" height="390" fill="#dfe5f6"/>`;
      b += g(sunG(22), { x: GX0 + 56, y: 310 }) + text(GX0 + 112, 312, 'おきて いる あいだ', { size: 36, w: 900, anchor: 'start', fill: C.ochre });
      b += g(moonG(0.95), { x: XS + 50, y: 310 }) + text(XS + 96, 312, 'ねむって いる あいだ', { size: 36, w: 900, anchor: 'start', fill: '#4a5d8f' });
      b += `<path d="M ${GX0} 262 V 660 H ${GX1 + 26}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><line x1="${GX0}" y1="${CY}" x2="${GX1}" y2="${CY}" stroke="${C.muted}" stroke-width="3" stroke-dasharray="8 10" opacity="0.5"/>`;
      b += text(GX0 - 18, CY - A, 'よく とおる', { size: 32, w: 900, anchor: 'end', fill: C.muted }) + text(GX0 - 18, CY + A, 'つまる', { size: 32, w: 900, anchor: 'end', fill: C.muted });
      const path = sg => { let d = ''; for (let x = GX0; x <= head; x += 6) d += (d ? ' L ' : 'M ') + x + ' ' + (CY - sg * A * Math.sin(phi(x))).toFixed(1); return d; };
      if (head > GX0 + 6) {
        b += `<path d="${path(1)}" fill="none" stroke="${NC.a}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${path(-1)}" fill="none" stroke="${NC.b}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
        const sv = Math.sin(phi(head));
        b += `<circle cx="${head}" cy="${CY - A * sv}" r="13" fill="${NC.a}" stroke="#fff" stroke-width="5"/><circle cx="${head}" cy="${CY + A * sv}" r="13" fill="${NC.b}" stroke="#fff" stroke-width="5"/>`;
        b += g(nosePair(0.5 + 0.45 * sv, 0.5 - 0.45 * sv, { tags: true }), { x: clamp(head, GX0 + 40, GX1 - 40), y: 196, s: 0.95 });
      }
      const brk = (x1, x2, s, st, col) => g(`<path d="M ${x1} 676 V 694 H ${x2} V 676" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, st, 0.3) }) + pop(text(0, 0, s, { size: 50, w: 900, fill: col }), t, st + 0.2, (x1 + x2) / 2, 736);
      b += brk(GX0, GX0 + 300, 'やく 2じかん', cue(2) + L2 * 0.62, C.ochre);
      b += brk(XS, GX1, 'やく 4じかんはん', cue(3) + L3 * 0.62, '#4a5d8f');
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 1760, 1050, { s: 0.5, start: cue(4) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 6. 横向きにねると、下になった側がつまりやすい
SCENES.push({
  id: 'lying',
  draw(t) {
    let out = paperBg() + topBadge();
    const HX = 450, HY = 500, HS = 0.72, DX = 1440, DY = 470, DS = 0.78;
    const kl = lerp(0.45, 0.9, eio(prog(t, cue(2) + 0.3, 1.6))), kr = lerp(0.45, 0.15, eio(prog(t, cue(1) + 0.3, 1.4)));
    // ベッド
    let bed = `<rect x="80" y="742" width="1000" height="46" rx="18" fill="#c9a877"/><rect x="100" y="700" width="960" height="56" rx="24" fill="#f4ead8" stroke="${C.line}" stroke-width="5"/>`;
    bed += `<ellipse cx="420" cy="704" rx="300" ry="44" fill="#fff" stroke="#d9d2c0" stroke-width="5"/>`;
    bed += `<path d="M 630 716 V 600 Q 630 540 700 540 H 970 Q 1040 540 1040 610 V 716 Z" fill="#8fb7d9" stroke="#6f9cc2" stroke-width="6" stroke-linejoin="round"/><path d="M 670 600 H 1000 M 670 656 H 1000" stroke="#b9d4ea" stroke-width="8" stroke-linecap="round"/>`;
    out += pop(bed, t, 0.2, 0, 0, { d: 0.4 });
    out += g(faceBig(NOW.t, { eyes: 'closed', lk: 1 - kl, rk: 1 - kr, pl: (1 - kl) * 0.7, pr: (1 - kr) * 0.7 }), { x: HX, y: HY, s: HS, r: -90, o: prog(t, 0.3, 0.4) });
    out += zzz(HX - 150, HY - 220, NOW.t, prog(t, 0.8, 0.4), '#7f97bd', 1.2);
    out += pop(text(0, 0, 'よこむきに ねると…', { size: 56, w: 900 }), t, cue(0) + 0.3, 1440, 470, { end: cue(1) + 0.1 });
    // 鼻の奥（横になっているので、上の通り道と下の通り道）
    const zk = prog(t, cue(1) + 0.1, 0.5);
    if (zk > 0) {
      const nx = HX + 100 * HS, ny = HY;
      out += g(`<path d="M ${nx + 20} ${ny - 44} L ${DX - 205} ${DY - 255} L ${DX - 205} ${DY + 255} L ${nx + 20} ${ny + 44} Z" fill="${C.blueUi}" opacity="0.1"/><circle cx="${nx}" cy="${ny}" r="60" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: zk });
      out += g(noseInside('nl', kl, kr, NOW.t, { label: false, rot: -90 }), { x: DX, y: DY, s: DS * lerp(0.9, 1, eo(zk)), r: -90, o: zk });
      out += pop(badge('うえ：よく とおる', { fill: NC.a, size: 46 }), t, cue(1) + (cueE(1) - cue(1)) * 0.45, DX, 150);
      out += pop(badge('した：つまりやすい', { fill: C.ochre, size: 46 }), t, cue(2) + (cueE(2) - cue(2)) * 0.45, DX, 790);
    }
    return out;
  },
});

// 7. 何のためかは、まだ決まっていない
SCENES.push({
  id: 'why',
  draw(t) {
    let out = paperBg() + topBadge();
    const NX = 400, NY = 430, L1 = cueE(1) - cue(1), fz = prog(t, cue(3) - 0.2, 0.6);
    const ak = lerp(altK(NOW.t, 1.3), 0, fz), lk = lerp(0.15, 0.95, ak), rk = lerp(0.95, 0.15, ak);
    out += pop(nosePair(lk, rk, { tags: true }), t, 0.2, NX, NY, { s: 3.1 });
    out += puff(NX - 78, NY + 148, lk * 0.55, NOW.t) + puff(NX + 78, NY + 148, rk * 0.55, NOW.t);
    out += pop(g(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre }), { r: 12 }), t, cue(0) + 0.4, NX + 250, 250, { end: cue(3) - 0.3 });
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4);
    if (aO > 0) {
      const drop = `<path d="M 0 -40 C 30 2 36 20 0 38 C -36 20 -30 2 0 -40 Z" fill="${NC.air}" stroke="#fff" stroke-width="5"/>`;
      const dust = [[-20, -14, 13], [16, -22, 9], [22, 14, 14], [-12, 20, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9a8f80"/>`).join('');
      const row = (icon, s) => card(940, 150) + g(icon, { x: -390 }) + text(-320, 2, s, { size: 46, w: 900, anchor: 'start' });
      let a = pop(text(0, 0, 'どうして かわりばんこ？', { size: 64, w: 900 }), t, cue(0) + 0.5, 1290, 200);
      a += pop(row(drop, 'くうきを しめらせて あたためる？'), t, cue(1) + L1 * 0.1, 1290, 370);
      a += pop(row(dust, 'よごれを とりのぞく？'), t, cue(1) + L1 * 0.5, 1290, 550);
      a += pop(badge('ほんとうの りゆうは まだ きまって いない', { fill: C.ochre, size: 44, pad: 38 }), t, cue(2) + 0.8, 1290, 730);
      out += g(a, { o: aO });
    }
    if (fz > 0) {
      out += zzz(NX - 270, NY + 70, NOW.t, fz, '#7f97bd', 1.5);
      let b = pop(text(0, 0, '「かたほうが やすんで いる」', { size: 62, w: 900 }), t, cue(3) + 0.3, 1290, 330);
      b += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 1.2, 1290, 500);
      b += pop(badge('まだ たしかめられて いない', { fill: C.ochre, size: 52, pad: 42 }), t, cue(3) + (cueE(3) - cue(3)) * 0.5, 1290, 690);
      out += b;
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const ak = altK(NOW.t, 2.0);
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'かわりばんこに かわる', { size: 60, w: 900, anchor: 'start' }) + g(nosePair(lerp(0.15, 1, ak), lerp(1, 0.15, ak)), { x: 500, y: 4, s: 1.3 }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ひだが ふくらむと つまる', NC.blood], ['ひとまわり やく 2じかん', NC.a], ['わけは まだ きまって いない', C.ochre]], t, 960, 660, { size: 38, gap: 30, start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const mini = g(mirrorG(150, 180), { s: 0.42 }), fogs = `<g transform="translate(-16 0)">${fogG(0.5)}</g><g transform="translate(30 6)">${fogG(0.26)}</g>`;
      const items = [
        [sunG(20), 'あさ、かたほうを そっと おさえる', C.ink],
        [mini, 'つめたい かがみに ふーっと いき', C.ink],
        [`<circle r="44" fill="#cfe3ee"/>` + fogs, 'くもりの おおきさを くらべる', C.ink],
        [clockG(38, 2), '2〜3じかん たったら もう いちど', C.ink],
        [warnIcon(0.9), 'かぜで はなづまりの ときは やらない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(90, 2, s, { size: 42, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 320 + i * 110);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1740, 262, { s: 0.42 });
      // ためしているところ
      const FX = 1290, FY = 580, FS = 0.42, MX = 1660, MY = 560, L2 = cueE(2) - cue(2), L3 = cueE(3) - cue(3), L4 = cueE(4) - cue(4);
      const sw = cue(3) + 0.2, off = cue(5) - 0.2;
      const fr = eo(prog(t, cue(1) + 0.5, 0.6)) * (1 - eo(prog(t, sw, 0.35))), fl = eo(prog(t, sw + 0.35, 0.45)) * (1 - eo(prog(t, off, 0.5)));
      const b1 = cue(2) + L2 * 0.55, b2 = cue(3) + L3 * 0.45, sx = eio(prog(t, cue(4) + L4 * 0.55, 1.2));
      const pl = 0.9 * win(t, b1 - 0.2, sw - 0.1, 0.3), pr = 0.3 * win(t, b2 - 0.2, cue(4) - 0.2, 0.3);
      b += pop(faceBig(NOW.t, { lk: lerp(0.9, 0.35, sx), rk: lerp(0.35, 0.9, sx), pl, pr, fl, fr }), t, cue(1) + 0.2, FX, FY, { s: FS });
      b += pop(mirrorG(330, 400), t, cue(2) - 0.3, MX, MY);
      b += g(windIcon(1, NC.air), { x: 1452, y: 640, o: Math.max(pl, pr) });
      const k1 = eo(prog(t, b1, 1.0)), k2 = eo(prog(t, b2, 1.0));
      b += g(fogG(k1 * lerp(1, 0.42, sx)), { x: MX - 72, y: MY + 10 }) + g(fogG(k2 * lerp(0.42, 1, sx)), { x: MX + 78, y: MY + 10 });
      b += g(`<circle cx="${MX - 72}" cy="${MY + 150}" r="13" fill="${NC.a}"/><circle cx="${MX + 78}" cy="${MY + 150}" r="13" fill="${NC.b}"/>`, { o: k1 });
      b += pop(clockG(54, sx * 14), t, cue(4) + 0.2, FX, 330);
      b += pop(`<path d="M -40 -12 H 40 m -16 -14 l 16 14 M 40 14 H -40 m 16 14 l -16 -14" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, t, cue(4) + L4 * 0.55, MX + 3, MY - 120, { end: cue(5) + 0.4 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「はなの あな」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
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
