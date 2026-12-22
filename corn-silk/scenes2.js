// みのまわり図鑑 動画「とうもろこしのヒゲは、何のためにあるの？」

// ---------- とうもろこしの道具 ----------
const CN = { k: '#f7cc3e', kd: '#dfa21c', moto: '#f6efcc', motoD: '#cfc38c', cob: '#f1e2a4', husk: '#86bf5a', huskD: '#5f9b45', huskL: '#b9dc92', silk: '#c2913f', silkNew: '#e3cf7e', silkOld: '#8a5a2c', stalk: '#6aa84f', pollen: '#ffd21f', sky: '#bfe3f5', soil: '#b98a5a' };
const EN = 12, EM = 5;
const etap = x => 1 - 0.5 * Math.pow(clamp((x + 330) / 638), 2.2);
const ekx = i => -330 + i * 58;
const eky = (i, j) => (j - (EM - 1) / 2) * 50 * etap(ekx(i));
// ヒゲの道すじ（つぶ → 列のあいだ → 先 → 外）
function silkPts(i, j, outLen = 380) {
  const f = (j - (EM - 1) / 2) + (j < (EM - 1) / 2 ? -0.5 : 0.5) + (i / EN - 0.5) * 0.24;
  const pts = [[ekx(i), eky(i, j)], [ekx(i) + 20, f * 50 * etap(ekx(i) + 20)]];
  for (let x = ekx(i) + 58; x < 372; x += 58) pts.push([x, f * 50 * etap(x)]);
  pts.push([380, f * 24], [440, f * 9], [500, f * 10 + 4]);
  const n = 5;
  for (let q = 1; q <= n; q++) { const u = q / n; pts.push([500 + outLen * u, f * 10 + 4 + f * 26 * u + 90 * u * u + Math.sin(i * 1.7 + j) * 14 * u]); }
  return pts;
}
const ptsD = pts => 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
// 横向きの実（根元が左、先が右）。grow(i,j) 0..1：つぶのもと → つぶ。silk(i,j) 0..1：ヒゲののび。
function earH({ grow = () => 1, silk = () => 1, silkCol = () => CN.silk, husk = 0, outLen = 380, sw = 4 } = {}) {
  let o = '';
  if (husk) o += `<path d="M -440 0 Q -410 -200 -100 -180 Q 320 -160 500 0 Q 320 160 -100 180 Q -410 200 -440 0 Z" fill="${CN.huskL}" stroke="${CN.huskD}" stroke-width="8" opacity="${husk}"/>`;
  o += `<rect x="-480" y="-26" width="100" height="52" rx="16" fill="${CN.huskD}"/>`;
  o += `<path d="M -384 0 Q -388 -152 -200 -142 Q 150 -136 380 -30 Q 402 0 380 30 Q 150 136 -200 142 Q -388 152 -384 0 Z" fill="${CN.cob}" stroke="#d8c47a" stroke-width="6"/>`;
  let ks = '', ss = '';
  for (let i = 0; i < EN; i++) for (let j = 0; j < EM; j++) {
    const gk = clamp(grow(i, j)), tp = etap(ekx(i)), x = ekx(i), y = eky(i, j);
    const w = lerp(22, 52, gk), h = lerp(22, 46 * tp, gk);
    ks += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.42}" fill="${mix(CN.moto, CN.k, gk)}" stroke="${mix(CN.motoD, CN.kd, gk)}" stroke-width="3"/>`;
    if (gk > 0.6) ks += `<ellipse cx="${x - w * 0.16}" cy="${y - h * 0.2}" rx="${w * 0.16}" ry="${h * 0.12}" fill="#fff" opacity="${0.55 * (gk - 0.6) / 0.4}"/>`;
    const sk = clamp(silk(i, j));
    if (sk > 0) ss += `<path d="${ptsD(silkPts(i, j, outLen))}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - sk}" fill="none" stroke="${silkCol(i, j)}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return o + ks + ss;
}
// 皮（上と下の2枚）。open 0..1 でひらく
const huskLeaves = (open = 0) => {
  const up = `<path d="M -440 0 Q -400 -210 -80 -185 Q 330 -160 560 -6 Q 200 26 -440 0 Z" fill="${CN.husk}" stroke="${CN.huskD}" stroke-width="8" stroke-linejoin="round"/><path d="M -380 -40 Q -80 -140 420 -30" fill="none" stroke="${CN.huskD}" stroke-width="5" opacity="0.5"/><path d="M -330 -90 Q -60 -165 300 -80" fill="none" stroke="${CN.huskD}" stroke-width="5" opacity="0.4"/>`;
  return `<g transform="rotate(${-30 * open} -440 0)">${up}</g><g transform="rotate(${30 * open} -440 0) scale(1 -1)">${up}</g>`;
};
// とうもろこしの株（足もとが原点。高さ 560＋おばな）
function cornPlant(t = 0, { s = 1, silk = 1, seed = 0 } = {}) {
  const sw = Math.sin(t * 1.3 + seed) * 1.6;
  let o = `<rect x="-11" y="-560" width="22" height="560" rx="9" fill="${CN.stalk}"/>`;
  [[-90, 1], [-200, -1], [-320, 1], [-430, -1], [-500, 1]].forEach(([y, d], k) => {
    const L = 230 - k * 22;
    o += `<path d="M 0 ${y} Q ${d * L * 0.5} ${y - 110} ${d * L} ${y - 10} Q ${d * L * 0.5} ${y - 62} 0 ${y + 26} Z" fill="${k % 2 ? CN.husk : CN.huskD}"/>`;
  });
  // おばな（てっぺんのふさ）
  for (let k = -3; k <= 3; k++) {
    const a = (-90 + k * 17) * Math.PI / 180, L = 105 - Math.abs(k) * 8, x2 = Math.cos(a) * L, y2 = -560 + Math.sin(a) * L;
    o += `<line x1="0" y1="-556" x2="${x2}" y2="${y2}" stroke="#c9b25a" stroke-width="7" stroke-linecap="round"/>`;
    for (let q = 2; q <= 5; q++) o += `<circle cx="${x2 * q / 5 + (q % 2 ? 5 : -5)}" cy="${-556 + (y2 + 556) * q / 5}" r="6" fill="#e6cf6a"/>`;
  }
  // めばな（皮につつまれた ほ）とヒゲ
  let ear = `<path d="M 0 0 Q 20 -34 80 -30 Q 130 -22 150 0 Q 130 22 80 30 Q 20 34 0 0 Z" fill="${CN.husk}" stroke="${CN.huskD}" stroke-width="5"/><path d="M 16 0 Q 80 -14 138 0" fill="none" stroke="${CN.huskD}" stroke-width="4" opacity="0.6"/>`;
  if (silk > 0) for (let k = -3; k <= 3; k++) ear += `<path d="M 146 0 Q ${176} ${k * 9} ${146 + 62 * silk} ${k * 15 * silk + 6}" fill="none" stroke="${CN.silkNew}" stroke-width="4" stroke-linecap="round"/>`;
  o += `<g transform="translate(10 -235) rotate(-66)">${ear}</g>`;
  return `<g transform="scale(${s}) rotate(${sw})">${o}</g>`;
}
// 株のおばなの先・ヒゲの先（株の足もと x,y と大きさ s から）
const tasselAt = (x, y, s) => [x, y - 620 * s];
const silkAt = (x, y, s) => [x + 92 * s, y - 418 * s];
const field = (sky = CN.sky) => `<rect width="1920" height="1080" fill="${sky}"/>` + cloud(300, 210, 0.8) + cloud(1500, 160, 0.9) + `<path d="M 0 820 Q 480 780 960 815 T 1920 800 L 1920 1080 L 0 1080 Z" fill="#9ccf7c"/><path d="M 0 900 Q 600 860 1200 905 T 1920 890 L 1920 1080 L 0 1080 Z" fill="${CN.soil}"/>`;
const pollenDot = (x, y, r = 9, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CN.pollen}" stroke="#d9a400" stroke-width="${r * 0.22}" opacity="${o}"/>`;

// 1. つかみ：ふさふさのヒゲ、皮をむくと中までつながっている
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = field();
    const open = eio(prog(t, cue(1) + 0.3, 2.0));
    const ear = earH({ outLen: 300 }) + huskLeaves(open);
    out += g(ear, { x: 1090, y: 400 + Math.sin(t * 1.2) * 6, s: 0.9, r: -6 });
    out += pop(badge('ふさふさの ヒゲ', { fill: CN.silkOld, size: 44 }), t, cue(0) + 1.2, 1560, 250, { end: cue(1) + 0.2 });
    out += pop(badge('なかまで つながっている', { fill: C.accent, size: 44 }), t, cue(1) + 2.4, 1500, 180, { end: cue(3) - 0.2 });
    out += kidShow('S', t, 250, 850, { s: 0.6, start: cue(1) + 1.0, n: 0, look: [8, -4] });
    // 問い
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) out += g(card(900, 170) + text(0, 2, 'ヒゲは なんの ため？', { size: 76, w: 900 }), { x: 1100, y: 760 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">とうもろこしの <tspan fill="${CN.silkOld}">ヒゲ</tspan>は、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">何の ために あるの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(earH({ outLen: 300 }) + huskLeaves(0.25), { s: 0.36 }), t, t0 + 1.8, 900, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, '何の ためだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'あまい においで、虫を よぶため'], ['②', '花粉を 受けとって、つぶを 育てるため'], ['③', '雨から、つぶを まもるため']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('B', t, 1720, 850, { s: 0.66, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ヒゲ1本が、つぶ1つにつながる
const ONE_HI = [5, 1];
SCENES.push({
  id: 'one',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 800, EY = 470, ES = 1.12;
    const W = p => [EX + p[0] * ES, EY + p[1] * ES];
    // はじめはうすいヒゲ。2行目で、つぶ1つずつから順にのびなおす
    const re = cue(1) + 0.3;
    const sk = (i, j) => t < re ? 1 : prog(t, re + 0.3 + (i * EM + j) * 0.055, 1.2);
    const fadeOld = 1 - prog(t, re - 0.3, 0.5);
    if (fadeOld > 0) out += g(earH({ silkCol: () => CN.silkNew }), { x: EX, y: EY, s: ES, o: 1 });
    if (t >= re - 0.3) out += g(earH({ silk: sk }), { x: EX, y: EY, s: ES, o: prog(t, re - 0.3, 0.5) });
    // 1本だけたどる（外の先 → つぶ）
    const pts = silkPts(ONE_HI[0], ONE_HI[1]);
    const tr = eio(prog(t, cue(0) + 0.8, 3.6)), hiO = 1 - prog(t, re - 0.3, 0.5);
    if (hiO > 0) {
      out += g(`<path d="${ptsD(pts)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${-(1 - tr)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: EX, y: EY, s: ES, o: hiO });
      const kp = W(pts[0]), kk = prog(t, cue(0) + 4.4, 0.4);
      out += g(`<circle r="46" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: kp[0], y: kp[1], o: kk * hiO, s: Math.max(back(kk), 0.001) });
      out += pop(badge('この つぶ 1つ', { fill: C.red, size: 40 }), t, cue(0) + 4.6, kp[0] - 40, kp[1] - 110 - 90, { end: re - 0.3 });
      const ep = W(pts[pts.length - 1]);
      out += pop(badge('ヒゲ 1ぽん', { fill: CN.silkOld, size: 40 }), t, cue(0) + 0.6, ep[0] - 60, ep[1] + 80, { end: re - 0.3 });
    }
    out += pop(badge('つぶの もとから 1ぽんずつ', { fill: C.accent, size: 46 }), t, cue(1) + 1.2, 800, 200, { end: cue(2) - 0.1 });
    out += pop(badge('ヒゲの かず ＝ つぶの もとの かず', { fill: C.blueUi, size: 50, pad: 44 }), t, cue(2) + 0.3, 800, 200);
    out += kidShow('B', t, 1790, 850, { s: 0.5, start: cue(2) + 1.0, n: 0, side: 'left' });
    return out;
  },
});

// 4. おばなとめばな、ヒゲはめしべ
SCENES.push({
  id: 'plant',
  draw(t) {
    let out = field() + topBadge();
    const PX = 420, PY = 880, PS = 1.12;
    out += g(cornPlant(t, { s: PS }), { x: PX, y: PY });
    const ta = tasselAt(PX, PY, PS), si = silkAt(PX, PY, PS);
    const lab = (str, col, t0, x, y, tx, ty) => {
      const k = prog(t, t0, 0.4);
      return k <= 0 ? '' : g(`<line x1="${tx}" y1="${ty}" x2="${x - 60}" y2="${y}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="10" fill="${C.ink}"/>`, { o: k }) + pop(badge(str, { fill: col, size: 50, pad: 40 }), t, t0, x + 90, y);
    };
    out += lab('おばな', '#b08a1e', cue(1) + 0.2, 720, 230, ta[0] + 40, ta[1] + 40);
    out += lab('めばな', CN.huskD, cue(1) + 2.6, 760, 560, si[0] - 34, si[1] + 66);
    out += pop(badge('1ぽんの くきに 2しゅるいの はな', { fill: C.accent, size: 44 }), t, cue(0) + 0.8, 1280, 200, { end: cue(1) - 0.1 });
    // ヒゲの大写し
    const zk = prog(t, cue(2) - 0.1, 0.5);
    if (zk > 0) {
      let z = `<circle r="300" fill="#f6fbef" stroke="${C.blueUi}" stroke-width="14"/>`;
      z += `<clipPath id="zc"><circle r="292"/></clipPath><g clip-path="url(#zc)"><g transform="translate(-330 60) scale(0.9)">${earH({ outLen: 330, sw: 5, silkCol: () => CN.silk })}${huskLeaves(0.16)}</g></g>`;
      out += g(`<line x1="${si[0]}" y1="${si[1]}" x2="1130" y2="470" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: zk });
      out += g(z, { x: 1400, y: 500, o: zk, s: lerp(0.9, 1, eo(zk)) });
      out += pop(badge('ヒゲ ＝ めしべ', { fill: CN.silkOld, size: 54, pad: 44 }), t, cue(2) + 0.6, 1400, 170);
      out += pop(badge('かふんを うけとる ところ', { fill: C.blueUi, size: 42 }), t, cue(2) + 2.8, 1400, 775);
    }
    return out;
  },
});

// 5. 花粉が風でとんでくる
SCENES.push({
  id: 'wind',
  draw(t) {
    let out = field() + topBadge();
    const PL = [[330, 870, 0.95], [940, 880, 1.0], [1550, 870, 0.95]];
    const W0 = cue(2) + 0.2;
    // 風の線
    const wk = prog(t, W0, 0.5);
    if (wk > 0) for (let i = 0; i < 7; i++) {
      const f = ((t * 0.5 + i * 0.37) % 1), y = 250 + i * 62 + Math.sin(i * 2.3) * 20, x = -200 + f * 2300;
      out += `<path d="M ${x} ${y} q 60 -16 120 0 t 120 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${0.75 * wk * Math.sin(f * Math.PI)}"/>`;
    }
    PL.forEach(([x, y, s], k) => { out += g(cornPlant(t, { s, seed: k }), { x, y }); });
    // 花粉
    for (let i = 0; i < 66; i++) {
      const p = i % 3, [x, y, s] = PL[p], ta = tasselAt(x, y, s);
      const born = cue(0) + 0.4 + rnd(i, 21) * 3.0;
      if (t < born) continue;
      const jx = (rnd(i, 22) - 0.5) * 150, jy = (rnd(i, 23) - 0.5) * 70;
      const go = W0 + rnd(i, 24) * 3.2;
      if (t < go) {
        const age = t - born;
        out += pollenDot(ta[0] + jx + Math.sin(age * 1.4 + i) * 10, ta[1] + 20 + jy + Math.min(age, 5) * 9, 8, prog(t, born, 0.3));
      } else {
        const f = clamp((t - go) / 2.4), e = eio(f);
        const x0 = ta[0] + jx, y0 = ta[1] + 20 + jy + 30;
        let x1, y1;
        if (p < 2) { const sp = silkAt(...PL[p + 1]); x1 = sp[0] - 6 + (rnd(i, 25) - 0.5) * 44; y1 = sp[1] + (rnd(i, 26) - 0.5) * 40; }
        else { x1 = 2050; y1 = y0 + 160; }
        out += pollenDot(lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(f * Math.PI) * 50 + Math.sin(t * 5 + i) * 5 * (1 - f), 8);
      }
    }
    out += pop(badge('かふん', { fill: '#b08a1e', size: 46 }), t, cue(0) + 1.2, 560, 250, { end: cue(1) - 0.1 });
    out += pop(badge('1かぶで 200まん〜500まん つぶ', { fill: '#b08a1e', size: 52, pad: 44 }), t, cue(1) + 0.2, 960, 200, { end: cue(2) - 0.1 });
    out += pop(badge('かぜに のって、ほかの かぶの ヒゲへ', { fill: C.blueUi, size: 48, pad: 40 }), t, cue(2) + 1.4, 1060, 200);
    return out;
  },
});

// 6. 花粉のくだが、ヒゲの中を通る
const TB = { p0: [470, 560], p1: [1000, 330], p2: [1660, 500], u0: 0.74 };
const tbez = u => { const a = 1 - u; return [a * a * TB.p0[0] + 2 * a * u * TB.p1[0] + u * u * TB.p2[0], a * a * TB.p0[1] + 2 * a * u * TB.p1[1] + u * u * TB.p2[1]]; };
SCENES.push({
  id: 'tube',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#f3f7e9"/>` + topBadge();
    // 実のはし（左）とつぶのもと
    out += `<path d="M 0 250 L 300 250 Q 420 300 420 560 Q 420 800 300 850 L 0 850 Z" fill="${CN.cob}" stroke="#d8c47a" stroke-width="8"/>`;
    [[250, 360], [250, 760], [120, 460], [120, 660]].forEach(([x, y]) => { out += `<circle cx="${x}" cy="${y}" r="54" fill="${CN.moto}" stroke="${CN.motoD}" stroke-width="6"/>`; });
    const gk = eo(prog(t, cue(3) + 0.3, 2.0));
    const R = lerp(70, 112, gk);
    // ヒゲ（太い管として大写し）
    const d = `M ${TB.p0.join(' ')} Q ${TB.p1.join(' ')} ${TB.p2.join(' ')}`;
    out += `<path d="${d} L 2000 560" fill="none" stroke="${CN.silk}" stroke-width="86" stroke-linecap="round"/><path d="${d} L 2000 560" fill="none" stroke="#f4e6ae" stroke-width="66" stroke-linecap="round"/>`;
    out += pop(badge('ヒゲ（おおきく した ところ）', { fill: CN.silkOld, size: 40 }), t, 0.3, 660, 330, { end: cue(1) - 0.2 });
    // 花粉がつく
    const land = tbez(TB.u0), lp = [land[0], land[1] - 62];
    const fk = eo(prog(t, cue(0) + 0.2, 1.3));
    const px = lerp(1640, lp[0], fk), py = lerp(130, lp[1], fk) - Math.sin(fk * Math.PI) * 40;
    // くだ
    const sprout = prog(t, cue(0) + 2.2, 0.8);
    const k1 = eio(prog(t, cue(1) + 0.3, cueE(1) - cue(1))) * 0.55, k2 = eio(prog(t, cue(2) + 0.2, cueE(2) - cue(2) - 0.6)) * 0.45;
    const reach = k1 + k2;
    if (sprout > 0) {
      const pts = [[lp[0], lp[1] + 20], [lerp(lp[0], land[0], sprout), lerp(lp[1] + 20, land[1], sprout)]];
      if (reach > 0) for (let q = 1; q <= 40; q++) { const u = TB.u0 * (1 - reach * q / 40); pts.push(tbez(u)); }
      out += `<path d="${ptsD(pts)}" fill="none" stroke="#e8792a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
      const tip = pts[pts.length - 1];
      out += `<circle cx="${tip[0]}" cy="${tip[1]}" r="13" fill="#ffb060" stroke="#e8792a" stroke-width="5"/>`;
    }
    // つぶのもと（くだがとどくと育つ）
    out += `<circle cx="${TB.p0[0] - 40}" cy="${TB.p0[1]}" r="${R}" fill="${mix(CN.moto, CN.k, gk)}" stroke="${mix(CN.motoD, CN.kd, gk)}" stroke-width="8"/>`;
    if (gk > 0.3) out += `<ellipse cx="${TB.p0[0] - 70}" cy="${TB.p0[1] - 40}" rx="${R * 0.22}" ry="${R * 0.14}" fill="#fff" opacity="${0.6 * gk}"/>`;
    out += g(text(0, 0, gk > 0.5 ? 'つぶ' : 'つぶの もと', { size: 44, w: 900 }), { x: 250, y: 200, o: prog(t, 0.5, 0.4) });
    out += pollenDot(px, py, 44, prog(t, cue(0), 0.3));
    out += g(text(0, 2, 'かふん', { size: 40, w: 900, fill: '#8a6a00' }), { x: px, y: py - 84, o: prog(t, cue(0) + 0.4, 0.3) * (1 - prog(t, cue(1) - 0.4, 0.3)) });
    out += pop(badge('すうふんで めを だす', { fill: '#c8602c', size: 46 }), t, cue(0) + 2.4, 1280, 720, { end: cue(1) - 0.2 });
    out += pop(badge('ほそい くだが のびる', { fill: '#c8602c', size: 46 }), t, cue(1) + 0.6, 1000, 720, { end: cue(2) - 0.2 });
    out += pop(badge('24じかん いないに とどく', { fill: C.blueUi, size: 50, pad: 44 }), t, cue(2) + 0.6, 1040, 720, { end: cue(3) - 0.2 });
    out += pop(badge('つぶが そだちはじめる', { fill: C.accent, size: 50, pad: 44 }), t, cue(3) + 0.4, 900, 720);
    if (gk > 0) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t, rr = R + 40 + Math.sin(t * 4 + i) * 10; out += `<circle cx="${TB.p0[0] - 40 + Math.cos(a) * rr}" cy="${TB.p0[1] + Math.sin(a) * rr}" r="9" fill="${C.yellow}" opacity="${gk * 0.9}"/>`; }
    out += kidShow('K', t, 1660, 850, { s: 0.75, start: cue(3) + 0.8, n: 0, side: 'left' });
    return out;
  },
});

// 7. 1日に4センチ近く、根元のヒゲから順に出る
SCENES.push({
  id: 'order',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 760, EY = 480, ES = 1.05;
    const st = i => i < 3 ? cue(0) + 0.4 + i * 0.5 : cue(1) + 0.4 + (i - 3) * 0.5;
    out += g(earH({ husk: 0.75, grow: () => 0, silk: (i, j) => eo(prog(t, st(i) + j * 0.05, 2.6)), silkCol: () => CN.silk }), { x: EX, y: EY, s: ES });
    // ものさし（のびる長さ）
    const rk = win(t, cue(0) + 1.6, cue(1) - 0.2, 0.4);
    if (rk > 0) {
      const x0 = EX + 500 * ES, L = 330 * eo(prog(t, cue(0) + 1.8, 2.4));
      let r = `<line x1="${x0}" y1="760" x2="${x0 + L}" y2="760" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/><path d="M ${x0 + L - 24} 738 L ${x0 + L} 760 L ${x0 + L - 24} 782" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><line x1="${x0}" y1="735" x2="${x0}" y2="785" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>`;
      out += g(r, { o: rk });
    }
    out += pop(badge('1にちに 4センチ ちかく', { fill: C.red, size: 52, pad: 44 }), t, cue(0) + 2.6, 1320, 200, { end: cue(1) - 0.2 });
    out += pop(badge('かわ', { fill: CN.huskD, size: 38 }), t, 0.4, 360, 250, { end: cue(1) - 0.2 });
    // 順番
    const a1 = prog(t, cue(1) + 0.2, 0.4);
    if (a1 > 0) {
      out += pop(badge('ねもとの ヒゲが さき', { fill: C.accent, size: 46 }), t, cue(1) + 0.2, 480, 200);
      out += g(`<path d="M 440 250 L 440 300" stroke="${C.accent}" stroke-width="9" stroke-linecap="round"/><path d="M 422 284 L 440 306 L 458 284" fill="none" stroke="${C.accent}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: a1 });
    }
    const a2 = prog(t, cue(1) + 3.2, 0.4);
    if (a2 > 0) {
      out += pop(badge('さきっぽの ヒゲは さいご', { fill: C.blueUi, size: 46 }), t, cue(1) + 3.2, 1180, 200);
      out += g(`<path d="M 1110 250 L 1110 360" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round"/><path d="M 1092 344 L 1110 366 L 1128 344" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: a2 });
    }
    // 順番の矢印（根元 → 先）
    const ak = prog(t, cue(1) + 1.0, 1.6);
    if (ak > 0) out += `<line x1="430" y1="750" x2="${lerp(430, 1060, eo(ak))}" y2="750" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round"/><path d="M ${lerp(430, 1060, eo(ak)) - 26} 726 L ${lerp(430, 1060, eo(ak))} 750 L ${lerp(430, 1060, eo(ak)) - 26} 774" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += pop(badge('ぜんぶ でそろうまで 4〜8か', { fill: C.ochre, size: 52, pad: 44 }), t, cue(2) + 0.3, 1500, 750);
    return out;
  },
});

// 8. 花粉がつかないと、つぶにならない
const MISS = (i, j) => i === 11 || (i === 10 && (j === 0 || j === 4));
SCENES.push({
  id: 'stop',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 760, EY = 500, ES = 1.05;
    const W = p => [EX + p[0] * ES, EY + p[1] * ES];
    const got = (i, j) => MISS(i, j) ? 0 : prog(t, cue(0) + 0.5 + rnd(i * 7 + j, 31) * 1.6, 0.5);
    out += g(earH({ husk: 0.5,
      grow: (i, j) => MISS(i, j) ? 0 : eo(prog(t, cue(0) + 2.6 + rnd(i * 7 + j, 32) * 1.5, 3.0)),
      silkCol: (i, j) => mix(CN.silkNew, CN.silkOld, got(i, j)) }), { x: EX, y: EY, s: ES });
    // 花粉がヒゲにつく
    for (let i = 0; i < EN; i++) for (let j = 0; j < EM; j++) {
      if (MISS(i, j)) continue;
      const st = cue(0) + 0.2 + rnd(i * 7 + j, 31) * 1.6, f = eo(prog(t, st, 0.6));
      if (f <= 0) continue;
      const pts = silkPts(i, j), q = pts.length - 1 - Math.floor(rnd(i * 7 + j, 33) * 4), u = rnd(i * 7 + j, 34), e = W([lerp(pts[q - 1][0], pts[q][0], u), lerp(pts[q - 1][1], pts[q][1], u)]);
      out += pollenDot(e[0], lerp(e[1] - 260, e[1], f), 9, Math.min(1, f * 3));
    }
    out += pop(badge('かふんが ついた ヒゲ：のびるのを やめる', { fill: CN.silkOld, size: 44 }), t, cue(0) + 1.6, 1000, 190, { end: cue(1) - 0.2 });
    // つかなかったヒゲのつぶ
    const mk = prog(t, cue(1) + 0.3, 0.5);
    if (mk > 0) {
      const c = W([ekx(11) - 14, 0]);
      out += g(`<ellipse rx="66" ry="112" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 14"/>`, { x: c[0], y: c[1], o: mk });
      out += pop(badge('かふんが つかなかった', { fill: C.red, size: 46 }), t, cue(1) + 0.3, 1180, 190, { end: cue(2) - 0.2 });
      out += g(`<line x1="${c[0] + 20}" y1="${c[1] - 124}" x2="1160" y2="232" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`, { o: mk * (1 - prog(t, cue(2) - 0.5, 0.3)) });
      out += pop(badge('つぶが そだたない', { fill: C.redUi, size: 46 }), t, cue(1) + 2.2, 1320, 790, { end: cue(2) - 0.2 });
    }
    out += pop(badge('ヒゲ 1ぽんずつに かふんが いる', { fill: C.blueUi, size: 54, pad: 46 }), t, cue(2) + 0.4, 960, 190);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1340, 170) + `<circle cx="-580" cy="0" r="50" fill="${C.accent}"/>` + text(-580, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-490, 2, '花粉を 受けとって、つぶを 育てるため', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 380, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ヒゲは めしべ', CN.silkOld], ['かふんが かぜで とんでくる', C.blueUi], ['くだが つぶの もとへ', '#c8602c']], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const mini = o => `<g transform="translate(-40 0) scale(0.13)">${earH({ outLen: 260, sw: 8 })}${huskLeaves(o)}</g>`;
      const items = [
        [mini(0.5), 'かわを 1まいずつ むいてみる', C.ink],
        [`<path d="M -60 20 Q -20 -40 20 10 T 66 -20" fill="none" stroke="${CN.silkOld}" stroke-width="9" stroke-linecap="round"/><circle cx="-60" cy="20" r="14" fill="${CN.k}" stroke="${CN.kd}" stroke-width="4"/>`, 'ヒゲが どの つぶへ いくか たどる', C.ink],
        [`<rect x="-62" y="-22" width="44" height="44" rx="14" fill="${CN.k}" stroke="${CN.kd}" stroke-width="4"/><rect x="22" y="-12" width="24" height="24" rx="9" fill="${CN.k}" stroke="${CN.kd}" stroke-width="4"/>`, 'さきっぽと ねもとの つぶを くらべる', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'たべものだから、おうちの ひとと いっしょに', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 340 + i * 135);
      });
      b += kidShow('K', t, 1700, 850, { s: 0.8, start: cue(1) + 0.8, n: 0, bubble: false });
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
    out += g(text(0, 0, 'くわしくは サイトの「とうもろこしの ヒゲは なんの ため？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 800, o: prog(t, 2.0, 0.5) });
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
