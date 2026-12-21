// みのまわり図鑑 動画「ハトは あるく とき、どうして くびを ふるの？」
// 出どころ：everyday-trivia trivia/bird-pigeon-head-bob.md（メモ：ideas/notes/pigeon-head-bob.md）
// 頭の動きは赤、体の動きは青（図鑑の図と同じ）。ハトの色は pigeon-babies の回と同じ。
const PB = {
  body: '#a4adb8', belly: '#c6cdd5', wing: '#8792a0', dark: '#4d5863',
  neck: '#4fae90', neck2: '#9a80cc', beak: '#3d4650', cere: '#fffdf6', eye: '#ee7a26', foot: '#d9705f', footD: '#b85a4c',
  sky: '#dff0fa', ground: '#eadbbb', groundD: '#d4c198', grass: '#9fd18c', grass2: '#7fbf74', fence: '#c9a877', fenceD: '#a5854f',
  headC: '#e8412c', bodyC: '#2f7de1',
};
// ---------- ハト ----------
// よこ向き（dir=1 右むき、-1 左むき）。(x,y) は体のまん中、足の先は y + 92*s。
//   hd：体から見た頭の前後（0 がふつう、+ で前。s=1 のときの px）
//   fa, fb：2本の足の先の前後、la, lb：足を上げる高さ。legs:false で足をかかない
function hato(x, y, s, { dir = 1, hd = 0, fa = 14, fb = -18, la = 0, lb = 0, legs = true } = {}) {
  const hx = 104 + hd, hy = -64;
  let o = `<path d="M -74 -18 L -178 -24 L -186 4 L -174 26 L -76 28 Z" fill="${PB.wing}" stroke="${PB.dark}" stroke-width="3" stroke-linejoin="round"/><path d="M -150 -23 L -178 -24 L -186 4 L -174 26 L -148 27 Z" fill="${PB.dark}"/>`;
  const leg = (fx, lift, col) => { const fy = 88 - lift; return `<path d="M 4 44 L ${fx} ${fy}" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="M ${fx} ${fy} l 22 5 M ${fx} ${fy} l 18 -3 M ${fx} ${fy} l -14 5" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`; };
  if (legs) o += leg(fb, lb, PB.footD) + leg(fa, la, PB.foot);
  o += `<ellipse cx="0" cy="0" rx="98" ry="56" fill="${PB.body}" transform="rotate(-8)"/><path d="M -74 26 Q -4 66 70 24 Q 30 40 -10 40 Q -44 38 -74 26 Z" fill="${PB.belly}"/>`;
  // 首（体と頭をつなぐ。頭の場所に合わせてのびちぢみする）
  o += `<path d="M 28 -44 Q ${(hx - 40) * 0.5 + 24} ${hy + 22} ${hx - 28} ${hy + 10} L ${hx + 26} ${hy + 20} Q ${hx + 4} ${-4} 86 20 Z" fill="${PB.body}"/>`;
  const nx = (hx + 56) / 2, ny = -30, na = 28 + hd * 0.35;
  o += `<ellipse cx="${nx}" cy="${ny}" rx="20" ry="30" fill="${PB.neck}" transform="rotate(${na} ${nx} ${ny})"/><ellipse cx="${nx - 6}" cy="${ny + 18}" rx="16" ry="19" fill="${PB.neck2}" opacity="0.8" transform="rotate(${na} ${nx - 6} ${ny + 18})"/>`;
  o += `<g transform="translate(${hx} ${hy})"><circle r="31" fill="${PB.body}"/><path d="M 27 -6 L 60 6 L 28 12 Z" fill="${PB.beak}"/><ellipse cx="31" cy="-4" rx="9" ry="6.2" fill="${PB.cere}"/><circle cx="8" cy="-6" r="8" fill="${PB.eye}"/><circle cx="9" cy="-6" r="4" fill="${C.ink}"/><circle cx="6.5" cy="-8.5" r="1.8" fill="#fff"/></g>`;
  o += `<path d="M -150 12 Q -110 -30 -20 -42 Q 40 -44 56 -18 Q 30 22 -40 26 Q -100 28 -150 12 Z" fill="${PB.wing}" stroke="${PB.dark}" stroke-width="3" stroke-linejoin="round"/><path d="M -60 -24 Q -46 0 -64 22 M -24 -32 Q -8 -6 -26 22" fill="none" stroke="${PB.dark}" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * dir} ${s})">${o}</g>`;
}
// ---------- 歩き方 ----------
// u は歩数（小数）。1歩のうち、はじめの 72% は頭が止まり（ホールド）、のこりで前へつき出す（スラスト）。
// 足を地面につくとき（u が整数）に、頭が止まりはじめる。
const STEP = 80, HOLD = 0.72;
const thrustF = f => eio(clamp((f - HOLD) / (1 - HOLD)));
function gait(u) {
  const n = Math.floor(u), f = u - n;
  const foot = ph => { const w = (u - ph) / 2, gg = w - Math.floor(w), q = clamp((gg - 0.6) / 0.4); return [2 * STEP * (eio(q) - gg) + 48, Math.sin(q * Math.PI) * 16]; };
  const [fa, la] = foot(0), [fb, lb] = foot(1);
  return { n, f, hold: f < HOLD, hd: STEP * (thrustF(f) - f) + 29, fa, la, fb, lb };
}
// 歩くハト（地面から見たとき）。x0 は歩きはじめの体の場所。bob:false で首をふらない
function hatoWalk(x0, y, s, u, { dir = 1, bob = true } = {}) {
  const G = gait(u);
  return hato(x0 + dir * STEP * s * u, y, s, { dir, hd: bob ? G.hd : 0, fa: G.fa, la: G.la, fb: G.fb, lb: G.lb });
}
// 地面から見た頭のまん中の x（右むき）
const headWX = (x0, s, u) => { const n = Math.floor(u), f = u - n; return x0 + s * (STEP * (n + thrustF(f)) + 133); };
// ---------- 背景 ----------
// 柵（目じるし）。cam だけ左へずらして描く
function fence(yTop, yBot, cam = 0, { gap = 150, w = 20 } = {}) {
  let o = `<rect x="0" y="${yTop + 40}" width="1920" height="16" fill="${PB.fence}"/><rect x="0" y="${yBot - 90}" width="1920" height="16" fill="${PB.fence}"/>`;
  const k0 = Math.floor(cam / gap) - 1;
  for (let k = k0; k < k0 + 16; k++) { const x = k * gap - cam; o += `<rect x="${x - w / 2}" y="${yTop}" width="${w}" height="${yBot - yTop}" rx="6" fill="${PB.fenceD}"/><rect x="${x - w / 2}" y="${yTop}" width="${w * 0.45}" height="${yBot - yTop}" rx="4" fill="${PB.fence}"/>`; }
  return o;
}
// 公園の地面と空。gy は地面の線
function parkBg(gy, cam = 0, { fenceTop = null, trees = true } = {}) {
  let o = `<rect width="1920" height="1080" fill="${PB.sky}"/>`;
  if (trees) for (let k = Math.floor(cam * 0.5 / 520) - 1; k < Math.floor(cam * 0.5 / 520) + 6; k++) { const x = k * 520 - cam * 0.5 + 200; o += tree(x, gy - 40, 2.0 + (((k % 3) + 3) % 3) * 0.25, ((k % 2) + 2) % 2 ? '#8fc98a' : '#a3d49b'); }
  o += `<rect x="0" y="${gy - 70}" width="1920" height="80" fill="${PB.grass}"/>`;
  if (fenceTop !== null) o += fence(fenceTop, gy, cam);
  o += `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${PB.ground}"/><rect x="0" y="${gy}" width="1920" height="10" fill="${PB.groundD}"/>`;
  return o;
}
const arrowR = (x1, x2, y, col, sw = 10) => { const d = x2 > x1 ? 1 : -1; return `<path d="M ${x1} ${y} L ${x2} ${y} M ${x2 - d * 22} ${y - 18} L ${x2} ${y} L ${x2 - d * 22} ${y + 18}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okMark = (r = 40) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.24}"/>`;
const pita = (x, y, o, size = 50) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${PB.headC}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">ピタッ</text>`, { x, y, o });

// 1. つかみ：公園のハトが首をふって歩く
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 790;
    let out = parkBg(700, 0, { fenceTop: 520 }) + cloud(380, 190, 0.8) + cloud(1500, 240, 0.6, '#fff', 0.85);
    // ハト：右へ歩く → ひと休み → 左へもどる（頭は進むほうを向く）
    const S = 0.8, P = 0.66, y = GY - 92 * S, XL = 620, T1 = 9.5, U1 = (T1 - 0.3) / P, XR = XL + STEP * S * U1;
    if (t < T1) out += hatoWalk(XL, y, S, Math.max(0, (t - 0.3) / P));
    else if (t < T1 + 0.5) out += hato(XR, y, S, { dir: 1, hd: 10 });
    else if (t < T1 + 1.0) out += hato(XR, y, S, { dir: -1, hd: 10 });
    else out += hatoWalk(XR, y, S, (t - T1 - 1.0) / P, { dir: -1 });
    // 子どもたち（はなれた所から見る）
    out += kidShow('S', t, 170, 840, { s: 0.5, start: 0.2, n: 0, bubble: false, look: [7, 0], enter: 'pop' });
    out += kidShow('B', t, 340, 840, { s: 0.5, start: 0.4, n: 1, look: [7, 0], enter: 'pop', side: 'right' });
    // 大きくして見る：体といっしょに動いて見ると、頭が前とうしろに動いて見える
    const zO = win(t, cue(1) - 0.2, cue(3) + 2.6, 0.4);
    if (zO > 0) {
      const u = t / P, cam = STEP * 1.25 * u;
      let z = `<clipPath id="hkc"><circle r="210"/></clipPath><circle r="222" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#hkc)"><rect x="-230" y="-230" width="460" height="460" fill="${PB.sky}"/><g transform="translate(-960 -640)">${fence(430, 760, cam, { gap: 170 })}<rect x="0" y="760" width="1920" height="200" fill="${PB.ground}"/>${hato(930, 760 - 92 * 1.25, 1.25, gait(u))}</g></g><circle r="216" fill="none" stroke="${C.ochre}" stroke-width="12"/>`;
      const aO = prog(t, cue(1) + 1.2, 0.4);
      z += g(arrowR(60, 170, -150, PB.headC, 12) + arrowR(40, -70, -150, PB.headC, 12), { o: aO });
      z += g(badge('まえ？ うしろ？', { fill: PB.headC, size: 40 }), { x: 0, y: -266, o: aO });
      out += g(z, { x: 1300, y: 300, o: zO, s: lerp(0.9, 1, eo(zO)) });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ハトは あるく とき、</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${PB.headC}">くび</tspan>を ふるの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const G = gait((t - t0) / 0.7);
      out += pop(hato(-20, 0, 1.0, G) + arrowR(150, 230, -150, PB.headC, 10) + arrowR(110, 30, -150, PB.headC, 10), t, t0 + 1.8, 960, 850);
    }
    return out;
  },
});

// 2. 予想（正解は1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'まわりを ぶれずに よく みる ため'], ['②', 'からだの バランスを とる ため'], ['③', 'リズムを とって あるきやすく する ため']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 48, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('B', t, 1700, 900, { s: 0.8, start: 0, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7], enter: 'pop' });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 頭は、うしろへは もどっていない（柵を目じるしに、地面から見る）
SCENES.push({
  id: 'illusion',
  draw(t) {
    const GY = 760, S = 1.1, P = 1.5, X0 = 300, y = GY - 92 * S, HY = y - 64 * S;
    let out = parkBg(GY, 0, { fenceTop: 440 }) + topBadge();
    const u = Math.max(0, (t - cue(0) - 1.0) / P), G = gait(u), hx = headWX(X0, S, u);
    // 頭の場所のしるし（止まった所に赤い点。前へしか進まない）
    const tM = cueE(0) - 1.6, mO = prog(t, tM, 0.4), n0 = Math.ceil(Math.max(0, (tM - cue(0) - 1.0) / P));
    if (mO > 0) {
      const RY = 808;
      out += g(text(0, 0, 'あたまの ばしょ', { size: 34, w: 900, fill: PB.headC, anchor: 'start' }), { x: 70, y: RY, o: mO });
      for (let n = n0; n <= G.n; n++) {
        const mx = headWX(X0, S, n), cur = n === G.n && G.hold;
        if (n > n0) out += arrowR(mx - STEP * S + 22, mx - 24, RY, PB.headC, 7);
        out += `<line x1="${mx}" y1="${HY}" x2="${mx}" y2="${RY}" stroke="${PB.headC}" stroke-width="5" stroke-dasharray="12 12" opacity="${cur ? 0.95 : 0.3}"/><circle cx="${mx}" cy="${RY}" r="${cur ? 16 : 12}" fill="${PB.headC}"/>`;
      }
    }
    out += hatoWalk(X0, y, S, u);
    if (mO > 0) {
      out += g(`<circle cx="${hx}" cy="${HY}" r="52" fill="none" stroke="${PB.headC}" stroke-width="8"/>`, { o: mO });
      if (u >= n0) out += pita(hx, HY - 96, clamp(G.f / 0.08) * (1 - prog(G.f, 0.45, 0.2)) * prog(t, cue(1) - 0.3, 0.3));
    }
    out += pop(badge('めじるしは うしろの さく', { fill: PB.fenceD, size: 40 }), t, cue(0) + 1.6, 1380, 330, { end: cue(1) - 0.2 });
    out += pop(badge('あたまは うしろへ もどらない', { fill: PB.headC, size: 46, pad: 40 }), t, cue(1) + 0.5, 960, 250);
    out += pop(badge('まえへ → ピタッ → まえへ → ピタッ', { fill: C.ink, size: 40 }), t, cue(2) + 0.4, 960, 360);
    out += kidShow('K', t, 620, 760, { s: 0.6, start: cue(3) - 0.9, n: 0, side: 'left' });
    return out;
  },
});

// 4. 「止まる」と「つき出す」のくり返し → 体から見ると前後に見える
SCENES.push({
  id: 'hold',
  draw(t) {
    const GY = 770, S = 1.3, X0 = 380, y = GY - 92 * S, HY = y - 64 * S, PA = 2.4, PB2 = 0.95;
    const tA = cue(0) + 0.2, tB = cue(3) - 0.6;
    const uA = tt => HOLD + Math.max(0, tt - tA) / PA;
    const u = t < tB ? uA(t) : uA(tB) + (t - tB) / PB2;
    const bodyX = X0 + STEP * S * u, k = eio(prog(t, tB, 1.2)), cam = k * (bodyX - 860);
    const G = gait(u), hx = headWX(X0, S, u) - cam;
    let out = parkBg(GY, cam, { fenceTop: 430 }) + topBadge();
    const aO = 1 - prog(t, tB - 0.2, 0.5);
    // A ゆっくり見る
    if (aO > 0 && t > tA - 0.2) {
      const hO = G.hold ? clamp(G.f / 0.06) * (1 - prog(G.f, HOLD - 0.06, 0.06)) : 0, thO = G.hold ? 0 : clamp((G.f - HOLD) / 0.04) * (1 - prog(G.f, 0.96, 0.04));
      out += g(`<line x1="${hx}" y1="${HY - 70}" x2="${hx}" y2="${GY}" stroke="${PB.headC}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: hO * aO });
      out += g(badge('あたまは ピタッ', { fill: PB.headC, size: 42 }), { x: hx + 10, y: HY - 120, o: hO * aO });
      out += g(badge('あたまを まえへ！', { fill: PB.headC, size: 42 }) + arrowR(-60, 90, 70, PB.headC, 12), { x: hx + 20, y: HY - 120, o: thO * aO });
      const bO = hO * prog(t, cue(1) - 0.3, 0.4) * aO;
      out += g(arrowR(-150, -20, 0, PB.bodyC, 12), { x: bodyX - cam - 150, y: y + 10, o: bO });
      out += g(badge('からだが おいつく', { fill: PB.bodyC, size: 38 }), { x: bodyX - cam - 40, y: GY + 50, o: bO });
    }
    out += hato(bodyX - cam, y, S, G);
    out += pop(badge('ゆっくり みると…', { fill: C.ink, size: 40 }), t, 0.3, 1560, 250, { end: tB - 0.2 });
    // B 体から見ると
    const bk = prog(t, tB + 0.6, 0.5);
    if (bk > 0) {
      out += pop(badge('からだから みると…', { fill: PB.bodyC, size: 46, pad: 40 }), t, tB + 0.6, 960, 250);
      const bx = bodyX - cam, hc = bx + S * 133;
      out += g(arrowR(hc + 10, hc + 110, HY - 110, PB.headC, 12) + arrowR(hc - 50, hc - 150, HY - 110, PB.headC, 12), { o: prog(t, tB + 1.6, 0.4) });
      out += pop(badge('まえ・うしろに うごいて みえる', { fill: PB.headC, size: 42 }), t, cue(3) + 2.4, 1330, 360);
    }
    return out;
  },
});

// 5. 足を トンと つくたびに、頭が ピタッ（1歩に1回）
SCENES.push({
  id: 'step',
  draw(t) {
    const GY = 760, S = 1.2, P = 1.3, X0 = 380, y = GY - 92 * S, HY = y - 64 * S;
    let out = parkBg(GY, 0, { fenceTop: null, trees: false }) + `<rect x="0" y="0" width="1920" height="${GY - 70}" fill="${C.paper}"/>` + topBadge();
    const u = Math.max(0, (t - 0.5) / P), G = gait(u);
    const RY = 400;
    // 足あと（下）と、頭が止まった所（上）に同じ番号
    for (let n = 1; n <= G.n; n++) {
      const fx = X0 + S * (48 + STEP * n), mx = headWX(X0, S, n), cur = n === G.n;
      out += `<g transform="translate(${fx + 8} ${GY + 44})"><path d="M -16 6 L 0 0 L 22 6 M 0 0 L 20 -6" fill="none" stroke="${PB.footD}" stroke-width="7" stroke-linecap="round" opacity="0.8"/></g>` + text(fx + 8, GY + 76 - 0, String(n), { size: 30, w: 900, fill: PB.footD });
      out += `<line x1="${mx}" y1="${RY + 20}" x2="${mx}" y2="${HY - 40}" stroke="${PB.headC}" stroke-width="5" stroke-dasharray="10 12" opacity="${cur && G.hold ? 0.9 : 0.25}"/><circle cx="${mx}" cy="${RY}" r="24" fill="${PB.headC}"/>` + text(mx, RY + 2, String(n), { size: 30, w: 900, fill: '#fff' });
    }
    out += hatoWalk(X0, y, S, u);
    if (G.n >= 1) {
      const fx = X0 + S * (48 + STEP * G.n), mx = headWX(X0, S, G.n), o = clamp(G.f / 0.06) * (1 - prog(G.f, 0.42, 0.2));
      out += g(`<text x="0" y="0" font-size="50" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${PB.footD}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">トン</text><path d="M -52 30 l -22 12 M 52 30 l 22 12 M 0 40 l 0 0" stroke="${PB.footD}" stroke-width="6" stroke-linecap="round"/>`, { x: fx + 110, y: GY - 36, o });
      out += pita(mx + 20, HY - 92, o);
    }
    out += g(text(0, 0, 'あたまが とまった ところ', { size: 34, w: 900, fill: PB.headC, anchor: 'start' }), { x: 70, y: RY - 70, o: prog(t, 1.4, 0.4) });
    out += chipsRow([['あしを トン', PB.footD], ['あたまが ピタッ', PB.headC]], t, 1300, 190, { size: 42, start: cue(1) + 0.3, step: 1.4 });
    out += pop(badge('1ぽに 1かい', { fill: C.ink, size: 46, pad: 40 }), t, cue(1) + 4.2, 1300, 290);
    return out;
  },
});

// 6. 頭を止めると、景色がぶれずに見える／人は目玉、ハトは頭
function viewScene(off, bugX, showBug) {
  // ハトの目にうつる景色（off だけ左へ流れる。720 ごとにくり返す）
  let o = `<rect x="0" y="0" width="860" height="440" fill="#cfe8f6"/><rect x="0" y="330" width="860" height="110" fill="${PB.grass}"/>`;
  for (let k = -1; k < 3; k++) {
    const x = k * 720 - (((off % 720) + 720) % 720);
    o += tree(x + 150, 350, 1.5, '#5aa85e') + tree(x + 520, 350, 1.15, '#73b86a') + `<circle cx="${x + 350}" cy="330" r="46" fill="#6fb86a"/><circle cx="${x + 400}" cy="340" r="36" fill="#6fb86a"/>` +
      `<circle cx="${x + 660}" cy="350" r="12" fill="#f4c542"/><rect x="${x + 657}" y="360" width="6" height="40" fill="#5c9a4f"/>`;
  }
  if (showBug) o += `<g transform="translate(${bugX} 392)"><path d="M -14 4 l -8 12 M 0 6 l 0 14 M 14 4 l 8 12" stroke="#3c4248" stroke-width="5" stroke-linecap="round"/><ellipse rx="26" ry="15" fill="#3c4248"/><circle cx="24" cy="-4" r="10" fill="#3c4248"/><path d="M 28 -12 l 8 -12 M 22 -13 l 2 -14" stroke="#3c4248" stroke-width="4" stroke-linecap="round"/></g>`;
  return o;
}
SCENES.push({
  id: 'still',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(3) - 0.6, 0.5);
    if (aO > 0) {
      const P = 2.2, u = t / P, G = gait(u), S = 1.0, GY = 770, bx = 330, y = GY - 92 * S;
      let a = `<rect x="60" y="${GY}" width="560" height="12" rx="6" fill="${PB.groundD}"/>`;
      // 地面のしるしが うしろへ流れる（体といっしょに見ている）
      for (let k = 0; k < 6; k++) { const x = 60 + ((((k * 120 - STEP * S * u) % 560) + 560) % 560); a += `<rect x="${x}" y="${GY + 22}" width="40" height="8" rx="4" fill="${PB.groundD}" opacity="0.7"/>`; }
      a += hato(bx, y, S, G);
      const hx = bx + S * (104 + G.hd), HY = y - 64 * S;
      a += g(badge(G.hold ? 'あたまが ピタッ' : 'あたまが うごく', { fill: G.hold ? PB.headC : '#8a9296', size: 38 }), { x: 340, y: 520 });
      // 目から景色のパネルへ
      a += `<path d="M ${hx + 20} ${HY - 10} L 760 300 M ${hx + 20} ${HY - 4} L 760 700" stroke="${C.ochre}" stroke-width="4" stroke-dasharray="10 12" opacity="0.7"/>`;
      const vO = prog(t, cue(0) + 1.6, 0.5);
      if (vO > 0) {
        const sp = G.hold ? 0 : Math.sin(clamp((G.f - HOLD) / (1 - HOLD)) * Math.PI), off = (G.n + thrustF(G.f)) * 180;
        const showBug = t > cue(2) - 0.3, bugX = 180 + (((t - cue(2)) * 46) % 520 + 520) % 520;
        let v = `<clipPath id="vwc"><rect x="0" y="0" width="860" height="440" rx="28"/></clipPath><filter id="mblur" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${(sp * 34).toFixed(1)} 0"/></filter>`;
        v += `<rect x="-14" y="-14" width="888" height="468" rx="38" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#vwc)"><g ${sp > 0.02 ? 'filter="url(#mblur)"' : ''}>${viewScene(off - (showBug ? 0 : 0), bugX, showBug)}</g></g>`;
        if (showBug && G.hold) v += g(`<circle r="62" fill="none" stroke="${C.red}" stroke-width="8"/>` + text(86, -50, '！', { size: 70, w: 900, fill: C.red }), { x: bugX + 4, y: 390, o: clamp(G.f / 0.1) });
        v += text(430, -58, 'ハトの めに うつる けしき', { size: 44, w: 900 });
        v += g(badge(G.hold ? 'とまって くっきり' : 'ながれて ぼやける', { fill: G.hold ? C.accent : '#8a9296', size: 42 }), { x: 430, y: 500 });
        out += g(v, { x: 800, y: 250, o: vO * aO });
      }
      out += g(a, { o: aO });
      out += pop(text(0, 0, 'どうして とめるの？', { size: 60, w: 900, fill: C.ochre }), t, cue(0) + 0.3, 340, 330, { end: cue(1) - 0.2 });
      out += pop(badge('うごく ものを みつけやすい', { fill: C.blueUi, size: 40 }) + text(0, 62, '（と かんがえられて いるよ）', { size: 30, w: 700, fill: C.muted }), t, cue(2) + 1.6, 340, 300, { end: cue(3) - 0.6 });
    }
    // B 人は目玉、ハトは頭
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const sw = Math.sin((t - cue(3)) * 2.4);
      let L = card(760, 560) + text(0, -210, 'ひと', { size: 56, w: 900 });
      L += `<circle cx="0" cy="-20" r="130" fill="#f6d2b8"/><path d="M -130 -40 Q -136 -160 0 -160 Q 136 -160 130 -50 Q 60 -110 -40 -100 Q -100 -80 -130 -40 Z" fill="#5a3d2b"/>`;
      [-52, 52].forEach(ex => { L += `<ellipse cx="${ex}" cy="-14" rx="34" ry="24" fill="#fffdf8" stroke="${C.ink}" stroke-width="4"/><circle cx="${ex + sw * 17}" cy="-14" r="15" fill="${C.ink}"/><circle cx="${ex + sw * 17 - 5}" cy="-19" r="5" fill="#fff"/>`; });
      L += `<path d="M -28 56 Q 0 76 28 56" fill="none" stroke="#b36a5e" stroke-width="6" stroke-linecap="round"/>`;
      L += arrowR(-20, 70, 142, PB.headC, 9) + arrowR(-40, -130, 142, PB.headC, 9) + text(0, 212, 'めだまを うごかす', { size: 46, w: 900, fill: PB.headC });
      out += g(L, { x: 540, y: 470, o: bO, s: lerp(0.95, 1, eo(bO)) });
      const b2 = prog(t, cue(3) + 2.6, 0.5);
      let R = card(760, 560) + text(0, -210, 'ハト', { size: 56, w: 900 });
      R += hato(-60, 10, 1.15, { hd: sw * 30, fa: 14, fb: -18 });
      R += arrowR(110, 200, -120, PB.headC, 9) + arrowR(60, -30, -120, PB.headC, 9) + text(0, 212, 'めは あたまと いっしょに うごく', { size: 42, w: 900, fill: PB.headC });
      out += g(R, { x: 1380, y: 470, o: b2, s: lerp(0.95, 1, eo(b2)) });
    }
    return out;
  },
});

// 7. ランニングマシンでは ふらない／手で運ぶと ふる
SCENES.push({
  id: 'tread',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    const aO = 1 - prog(t, cue(5) - 0.6, 0.5), bO = prog(t, cue(5) - 0.3, 0.5);
    if (aO > 0) {
      const BY = 700, S = 1.2, P = 0.8, u = t / P, G = gait(u), bx = 860, y = BY - 92 * S, HY = y - 64 * S;
      let a = `<rect x="0" y="0" width="1920" height="1080" fill="#eef4f1"/><rect x="0" y="${BY + 120}" width="1920" height="${1080 - BY - 120}" fill="#dcd6c6"/>`;
      a += tree(250, BY + 122, 2.3, '#7fbf74') + tree(1500, BY + 122, 1.9, '#8fc98a');
      // ベルト（しまが うしろへ動く）
      a += `<rect x="420" y="${BY}" width="900" height="44" rx="22" fill="#4a4f55"/>`;
      for (let k = 0; k < 9; k++) { const x = 440 + ((((k * 100 - STEP * S * u) % 860) + 860) % 860); a += `<rect x="${x}" y="${BY + 4}" width="34" height="10" rx="5" fill="#8d949b"/>`; }
      a += `<circle cx="444" cy="${BY + 22}" r="18" fill="#c9ced2"/><circle cx="1296" cy="${BY + 22}" r="18" fill="#c9ced2"/><path d="M 470 ${BY + 44} L 450 ${BY + 122} M 1270 ${BY + 44} L 1290 ${BY + 122}" stroke="#4a4f55" stroke-width="16" stroke-linecap="round"/>`;
      a += hato(bx, y, S, { hd: 0, fa: G.fa, la: G.la, fb: G.fb, lb: G.lb });
      a += pop(arrowR(1230, 1060, BY + 84, '#4a4f55', 10) + g(badge('ベルトが うしろへ うごく', { fill: '#4a4f55', size: 36 }), { x: 790, y: BY + 84 }), t, cue(0) + 2.0, 0, 0);
      a += pop(badge('けしきは うごかない', { fill: C.accent, size: 40 }), t, cue(1) + 2.0, 330, 300);
      const hx = bx + S * 104;
      a += g(`<line x1="${hx}" y1="${HY - 80}" x2="${hx}" y2="${BY}" stroke="${PB.headC}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: prog(t, cue(2) + 0.3, 0.4) });
      a += pop(badge('くびを ふらない', { fill: PB.headC, size: 50, pad: 44 }), t, cue(2) + 0.6, 960, 260);
      a += pop(badge('バランスも とれる', { fill: C.blueUi, size: 40 }), t, cue(3) + 1.0, 1380, 380);
      out += g(a, { o: aO }) + g(topBadge(), { o: aO });
      out += kidShow('S', t, 1720, 840, { s: 0.5, start: cue(4) - 0.9, n: 0, end: cue(5) - 0.6, side: 'left' });
    }
    if (bO > 0) {
      // 手で持って前へ運ぶ（歩いていないのに、頭は「止まる → 前へ」）
      const GY = 800, S = 1.2, D = 112, t0 = cue(5) + 0.4, bx = 430 + Math.max(0, t - t0) * 62, uu = (bx - 430) / D, n = Math.floor(uu), f = uu - n;
      const hd = (D / S) * (thrustF(f) - f) + 34, y = 520, HY = y - 64 * S, hx = bx + S * (104 + hd), hold = f < HOLD && t > t0;
      let b = parkBg(GY, 0, { fenceTop: 400 }) + topBadge();
      // うで（左下から）
      b += `<path d="M ${bx - 300} ${y + 330} L ${bx - 30} ${y + 96}" stroke="#7aa7c7" stroke-width="86" stroke-linecap="round"/><path d="M ${bx - 110} ${y + 166} L ${bx - 20} ${y + 88}" stroke="#f6d2b8" stroke-width="70" stroke-linecap="round"/>`;
      b += hato(bx, y, S, { hd, legs: false });
      b += `<path d="M ${bx - 96} ${y + 60} Q ${bx - 20} ${y + 128} ${bx + 84} ${y + 64} Q ${bx + 96} ${y + 40} ${bx + 70} ${y + 36} Q ${bx} ${y + 78} ${bx - 70} ${y + 40} Q ${bx - 100} ${y + 36} ${bx - 96} ${y + 60} Z" fill="#f6d2b8" stroke="#dcae90" stroke-width="4" stroke-linejoin="round"/>`;
      b += g(`<line x1="${hx}" y1="${HY - 70}" x2="${hx}" y2="${GY}" stroke="${PB.headC}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: hold ? clamp(f / 0.06) * (1 - prog(f, HOLD - 0.06, 0.06)) : 0 });
      if (t > t0) b += pita(hx + 10, HY - 100, hold ? clamp(f / 0.08) * (1 - prog(f, 0.4, 0.2)) : 0);
      b += g(arrowR(-90, 90, 0, PB.bodyC, 12) + g(badge('てで まえへ はこぶ', { fill: PB.bodyC, size: 38 }), { x: -290, y: 0 }), { x: bx + 60, y: y + 250, o: prog(t, cue(5) + 1.0, 0.4) * (1 - prog(t, cue(6) - 0.3, 0.4)) });
      b += pop(badge('あるいて いないのに くびを ふる', { fill: PB.headC, size: 44, pad: 40 }), t, cue(5) + 3.6, 960, 190, { end: cue(6) - 0.2 });
      // まとめ
      const c0 = cue(6) + 0.3;
      b += pop(card(560, 150) + text(-60, 2, 'あし', { size: 56, w: 900 }) + g(cross(0, 0, 0.55), { x: 170, y: 0, o: prog(t, c0 + 1.6, 0.25) }), t, c0, 560, 190, { s: 0.9 });
      b += pop(card(900, 150) + text(-50, 2, 'めに はいる けしきの うごき', { size: 48, w: 900 }) + g(okMark(40), { x: 380, y: 0, o: prog(t, c0 + 3.4, 0.25) }), t, c0 + 2.4, 1290, 190, { s: 0.9 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. カモやハクチョウは 首をふらない
function duck(x, y, s, step) {
  // マガモのオス（右むき）。(x,y) は足もと
  const a = Math.sin(step) * 16;
  let o = `<path d="M -6 -40 L ${-12 + a} -4 M 10 -40 L ${14 - a} -4" stroke="#e8902c" stroke-width="9" stroke-linecap="round"/><path d="M ${-12 + a} -4 l 26 4 l -30 2 Z M ${14 - a} -4 l 26 4 l -30 2 Z" fill="#e8902c" stroke="#e8902c" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<ellipse cx="0" cy="-76" rx="92" ry="50" fill="#b9b3a6"/><path d="M -92 -80 L -128 -104 L -112 -70 Z" fill="#4d5863"/><path d="M 40 -112 Q 96 -100 84 -56 Q 60 -34 28 -46 Z" fill="#8a5a3c"/>`;
  o += `<path d="M -70 -92 Q -10 -122 50 -96 Q 10 -66 -60 -70 Z" fill="#9c958a"/><rect x="-34" y="-84" width="44" height="12" rx="6" fill="#3f6fb5"/>`;
  o += `<path d="M 50 -110 Q 60 -150 78 -170 L 108 -160 Q 96 -130 88 -96 Z" fill="#2e7d4f"/><path d="M 56 -118 L 92 -108" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  o += `<circle cx="94" cy="-176" r="30" fill="#2e7d4f"/><path d="M 118 -184 L 164 -172 Q 168 -164 160 -162 L 118 -164 Z" fill="#e9c33a"/><circle cx="100" cy="-182" r="6" fill="${C.ink}"/><circle cx="98.500" cy="-184" r="1.8" fill="#fff"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`;
}
function swan(x, y, s) {
  // ハクチョウ（右むき、水にうく）。(x,y) は水面
  let o = `<path d="M -150 -10 Q -170 -70 -110 -84 Q -20 -110 70 -70 Q 110 -40 96 -6 Q 0 14 -150 -10 Z" fill="#fff" stroke="#d5dbe0" stroke-width="4"/><path d="M -120 -60 Q -40 -96 40 -62 Q -30 -40 -120 -60 Z" fill="#f1f4f6"/>`;
  o += `<path d="M 60 -40 Q 130 -60 110 -130 Q 96 -190 130 -208" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/><circle cx="134" cy="-212" r="24" fill="#fff"/><path d="M 152 -222 L 196 -204 L 152 -198 Z" fill="#ef8a2e"/><circle cx="152" cy="-212" r="9" fill="#2b2f33"/><circle cx="140" cy="-218" r="5" fill="${C.ink}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`;
}
SCENES.push({
  id: 'ducks',
  draw(t) {
    const GY = 690;
    let out = `<rect width="1920" height="1080" fill="${PB.sky}"/>` + cloud(500, 200, 0.7) + cloud(1400, 160, 0.9) + tree(150, GY - 60, 2.2, '#8fc98a') + tree(1780, 570, 1.6, '#8fc98a');
    out += `<rect x="0" y="${GY - 80}" width="1920" height="90" fill="${PB.grass}"/><rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${PB.ground}"/>`;
    // 池（右）
    out += `<path d="M 860 ${GY - 80} Q 820 ${GY + 40} 900 1080 L 1920 1080 L 1920 ${GY - 80} Z" fill="#8ec9e8"/><path d="M 860 ${GY - 80} Q 820 ${GY + 40} 900 1080 L 930 1080 Q 850 ${GY + 40} 892 ${GY - 80} Z" fill="#b9e0f2"/>`;
    const dx = 250 + t * 48, sx = 1180 + t * 44;
    out += duck(dx, GY + 40, 1.15, t * 9);
    for (let k = 0; k < 3; k++) { const rx = sx - 240 - k * 90 - ((t * 30) % 90); out += `<path d="M ${rx} ${GY + 44 + k * 14} q 30 -12 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${0.8 - k * 0.22}"/>`; }
    out += swan(sx, GY + 40, 1.15) + `<path d="M ${sx - 200} ${GY + 40} q 50 14 100 0 t 100 0 t 100 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;
    out += topBadge();
    return out +
      g(badge('カモ：あるいても', { fill: C.accent, size: 40 }), { x: dx + 20, y: GY - 260, o: prog(t, cue(0) + 0.8, 0.4) }) +
      g(badge('ハクチョウ：およいでも', { fill: C.blueUi, size: 40 }), { x: sx + 10, y: GY - 300, o: prog(t, cue(0) + 2.6, 0.4) }) +
      pop(badge('くびを ふらない', { fill: PB.headC, size: 50, pad: 44 }), t, cue(0) + 4.0, 960, 250);
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'まわりを ぶれずに よく みる ため', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['あたまを ピタッと とめる', PB.headC], ['けしきが ぶれない', C.accent], ['うごく ものを みつけやすい', C.blueUi]], t, 960, 660, { size: 36, start: 2.6, step: 1.2 });
      a += g(text(0, 0, '（と かんがえられて いるよ）', { size: 32, w: 700, fill: C.muted }), { x: 960, y: 750, o: prog(t, 6.0, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const fenceIc = `<rect x="-50" y="-20" width="100" height="8" fill="${PB.fence}"/><rect x="-50" y="14" width="100" height="8" fill="${PB.fence}"/>` + [-36, 0, 36].map(x => `<rect x="${x - 7}" y="-40" width="14" height="78" rx="4" fill="${PB.fenceD}"/>`).join('');
      const items = [
        [hato(-10, -4, 0.36, {}), 'はなれた ところから、よこむきの ハトを みる', C.ink],
        [fenceIc, 'さくや せんを めじるしに、あたまが とまるか みる', C.ink],
        [duck(-10, 44, 0.36, 0.6), 'いけでは、カモの あるきかたと くらべる', C.ink],
        [warnIcon(0.8), 'ちかづかない・おいかけない・エサを あげない', C.red],
        [warnIcon(0.8), 'みずの そばは おとなと いっしょ。ちかづきすぎない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(100, 2, s, { size: 44, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 200, 330 + i * 110);
      });
      b += pop(`<g transform="scale(0.8)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1700, 820, { s: 1 });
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
    out += g(text(0, 0, 'くわしくは サイトの「ハトは あるく とき、どうして くびを ふるの？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
