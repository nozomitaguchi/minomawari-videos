// ---------- この動画の道具 ----------
const HD = { R: '#3a8fd6', L: '#f08a3c', gray: '#b9bec6', skin: '#f6d6bd', skinL: '#e2b596', brain: '#f4b4bf', brainL: '#d98a98', cheek: '#f2a99a' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okMark = (r = 40) => `<circle r="${r}" fill="#3aa856" stroke="#fff" stroke-width="${r * 0.14}"/><path d="M ${-r * 0.42} ${r * 0.02} l ${r * 0.3} ${r * 0.32} l ${r * 0.56} ${-r * 0.62}" fill="none" stroke="#fff" stroke-width="${r * 0.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 手（手のこうを上から見たところ。中心 0,0、高さ およそ300）。dir = 1 で右手（親指が左）、-1 で左手（親指が右）
function handI(dir = 1, col = HD.skin, line = HD.skinL) {
  let o = `<g transform="scale(${dir} 1)">`;
  o += `<rect x="-108" y="-20" width="50" height="120" rx="25" fill="${col}" stroke="${line}" stroke-width="7" transform="rotate(-38 -83 80)"/>`;
  [[-62, -150, 150], [-18, -172, 170], [26, -160, 160], [68, -124, 126]].forEach(([x, y, h]) => { o += `<rect x="${x - 20}" y="${y}" width="40" height="${h}" rx="20" fill="${col}" stroke="${line}" stroke-width="7"/>`; });
  o += `<rect x="-84" y="-40" width="174" height="180" rx="54" fill="${col}" stroke="${line}" stroke-width="7"/><rect x="-78" y="-34" width="162" height="60" fill="${col}"/>`;
  return o + `</g>`;
}
// えんぴつ（中心 0,0、長さ 240、先が下）
const pencilI = () => `<g transform="rotate(20)"><rect x="-16" y="-120" width="32" height="170" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/><rect x="-16" y="-140" width="32" height="24" rx="6" fill="#e79aa0" stroke="${C.ink}" stroke-width="5"/><path d="M -16 50 L 0 96 L 16 50 Z" fill="#f1d7b0" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M -6 80 L 0 96 L 6 80 Z" fill="${C.ink}"/></g>`;
const spoonI = () => `<g transform="rotate(-20)"><rect x="-9" y="-20" width="18" height="140" rx="9" fill="#c9ced6" stroke="${C.ink}" stroke-width="5"/><ellipse cx="0" cy="-70" rx="38" ry="54" fill="#dfe3e9" stroke="${C.ink}" stroke-width="5"/></g>`;
// 人のしるし（足もと 0,0、高さ およそ200）
const personI = (col = HD.gray) => `<path d="M -46 0 Q -50 -104 0 -104 Q 50 -104 46 0 Z" fill="${col}"/><circle cx="0" cy="-150" r="44" fill="${col}"/><circle cx="-15" cy="-154" r="5" fill="#fff"/><circle cx="15" cy="-154" r="5" fill="#fff"/><path d="M -12 -136 Q 0 -126 12 -136" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
// かんたんな顔（中心 0,0）
const faceI = (r = 90, hair = '#4b3226', baby = false) => `<circle r="${r}" fill="${HD.skin}"/>` + (baby ? `<path d="M ${-r * 0.1} ${-r * 0.98} Q ${r * 0.1} ${-r * 1.3} ${r * 0.34} ${-r * 1.12} Q ${r * 0.14} ${-r * 1.1} ${r * 0.16} ${-r * 0.96} Z" fill="${hair}"/>` : `<path d="M ${-r * 0.98} ${-r * 0.1} Q ${-r} ${-r * 1.05} 0 ${-r * 1.06} Q ${r} ${-r * 1.05} ${r * 0.98} ${-r * 0.1} Q ${r * 0.5} ${-r * 0.62} 0 ${-r * 0.6} Q ${-r * 0.5} ${-r * 0.62} ${-r * 0.98} ${-r * 0.1} Z" fill="${hair}"/>`) +
  `<circle cx="${-r * 0.55}" cy="${r * 0.35}" r="${r * 0.15}" fill="${HD.cheek}" opacity="0.7"/><circle cx="${r * 0.55}" cy="${r * 0.35}" r="${r * 0.15}" fill="${HD.cheek}" opacity="0.7"/>` +
  [-1, 1].map(sd => `<ellipse cx="${sd * r * 0.36}" cy="${r * 0.08}" rx="${r * 0.1}" ry="${r * 0.13}" fill="#3a2a22"/>`).join('') +
  `<path d="M ${-r * 0.16} ${r * 0.44} Q 0 ${r * 0.58} ${r * 0.16} ${r * 0.44}" fill="none" stroke="#3a2a22" stroke-width="${r * 0.06}" stroke-linecap="round"/>`;
// サルの仲間の顔（中心 0,0、半径 およそ60）
const apeI = (fur = '#8a5a3a', skin = '#e8c9a8') => `<circle cx="-58" cy="-6" r="20" fill="${fur}"/><circle cx="58" cy="-6" r="20" fill="${fur}"/><circle cx="-58" cy="-6" r="10" fill="${skin}"/><circle cx="58" cy="-6" r="10" fill="${skin}"/><circle r="58" fill="${fur}"/><path d="M -40 -8 Q -40 -36 -16 -34 Q 0 -30 16 -34 Q 40 -36 40 -8 Q 46 44 0 46 Q -46 44 -40 -8 Z" fill="${skin}"/><circle cx="-17" cy="-10" r="7" fill="#3a2a22"/><circle cx="17" cy="-10" r="7" fill="#3a2a22"/><ellipse cx="-5" cy="10" rx="3" ry="4" fill="#3a2a22"/><ellipse cx="5" cy="10" rx="3" ry="4" fill="#3a2a22"/><path d="M -14 26 Q 0 36 14 26" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>`;
// 脳を上から見たところ（中心 0,0、前が上）。左右の色を変えられる
function brainTop(colL, colR, s = 1) {
  const half = (sd, col) => { let b = `<path d="M ${sd * 5} -112 C ${sd * 70} -122 ${sd * 108} -70 ${sd * 106} 0 C ${sd * 108} 70 ${sd * 70} 120 ${sd * 5} 112 Z" fill="${col}" stroke="${mix(col, '#000000', 0.22)}" stroke-width="6" stroke-linejoin="round"/>`;
    [[30, -70, 40, 10], [22, -20, 56, -8], [28, 30, 50, 14], [24, 76, 36, -6]].forEach(([x, y, dx, dy]) => { b += `<path d="M ${sd * x} ${y} q ${sd * dx * 0.5} ${dy - 18} ${sd * dx} ${dy}" fill="none" stroke="${mix(col, '#000000', 0.22)}" stroke-width="5" stroke-linecap="round"/>`; }); return b; };
  return `<g transform="scale(${s})">${half(-1, colL)}${half(1, colR)}</g>`;
}
// 10このつぶ（n こが右ききの色）
const dots10 = (n, r = 12, gap = 30) => Array.from({ length: 10 }, (_, i) => `<circle cx="${(i - 4.5) * gap}" cy="0" r="${r}" fill="${i < n ? HD.R : HD.L}"/>`).join('');
// 横に歩く人（右向き。足もと 0,0）
function walkerI(t) {
  const a = Math.sin(t * 6) * 28;
  return `<line x1="0" y1="-96" x2="${Math.sin(-a * Math.PI / 180) * 80}" y2="${-96 + Math.cos(a * Math.PI / 180) * 96 - 8}" stroke="${C.blueUi}" stroke-width="20" stroke-linecap="round"/><line x1="0" y1="-96" x2="${Math.sin(a * Math.PI / 180) * 80}" y2="${-96 + Math.cos(a * Math.PI / 180) * 96 - 8}" stroke="${mix(C.blueUi, '#000000', 0.2)}" stroke-width="20" stroke-linecap="round"/>` +
    `<rect x="-24" y="-200" width="48" height="116" rx="24" fill="${C.redUi}"/><line x1="0" y1="-180" x2="${Math.sin(a * Math.PI / 180) * 56}" y2="${-180 + Math.cos(a * Math.PI / 180) * 70}" stroke="${HD.skin}" stroke-width="16" stroke-linecap="round"/>` +
    `<circle cx="4" cy="-240" r="40" fill="${HD.skin}"/><path d="M -36 -244 Q -38 -284 4 -282 Q 40 -282 42 -256 Q 10 -262 -10 -246 Q -22 -236 -36 -244 Z" fill="#4b3226"/><circle cx="44" cy="-236" r="8" fill="${HD.skin}"/><circle cx="22" cy="-244" r="5" fill="#3a2a22"/><path d="M 16 -222 Q 26 -216 34 -222" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>`;
}

// 1. つかみ：えんぴつやスプーンを持つ手
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1);
    const LX = 400, RX = 1520, HY = 480;
    const hl = prog(t, cue(1) + L1 * 0.15, 0.5), hs = prog(t, cue(1) + L1 * 0.68, 0.5);
    out += pop(handI(-1, HD.skin, mix(HD.skinL, HD.L, hs)), t, 0.2, LX, HY, { d: 0.5, s: 1.05 });
    out += pop(handI(1, HD.skin, mix(HD.skinL, HD.R, hl)), t, 0.4, RX, HY, { d: 0.5, s: 1.05 + 0.08 * hl });
    out += pop(text(0, 0, 'ひだりて', { size: 56, w: 900, fill: HD.L }), t, 0.5, LX, HY + 250);
    out += pop(text(0, 0, 'みぎて', { size: 56, w: 900, fill: HD.R }), t, 0.7, RX, HY + 250);
    // えんぴつとスプーン：まん中に出て、右手のほうへ
    const mv = eio(prog(t, cue(1) + L1 * 0.1, 0.9));
    out += pop(pencilI(), t, cue(0) + 0.1, lerp(860, RX - 60, mv), lerp(430, HY - 150, mv), { s: lerp(1.2, 0.9, mv) });
    out += pop(spoonI(), t, cue(0) + L0 * 0.25, lerp(1060, RX + 80, mv), lerp(440, HY - 150, mv), { s: lerp(1.2, 0.9, mv) });
    out += pop(text(0, 0, 'どっちの てで もつ？', { size: 60, w: 900 }), t, cue(0) + L0 * 0.5, 960, 210, { end: cue(1) + 0.2 });
    out += pop(badge('みぎての ひとが ほとんど', { fill: HD.R, size: 50, pad: 44 }), t, cue(1) + L1 * 0.2, 1340, 150);
    out += pop(badge('ひだりての ひとは すこし', { fill: HD.L, size: 44 }), t, cue(1) + L1 * 0.7, 440, 160);
    out += kidShow('B', t, 900, 840, { s: 0.5, start: cue(2) - 0.6, n: 0, side: 'right' });
    out += pop(text(0, 0, '？', { size: 240, w: 900, fill: C.ochre }), t, cue(3) + 0.4, 960, 400);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      const T = (y, inner, st2) => g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st2, 0.4), s: lerp(0.94, 1, eo(prog(t, st2, 0.6))) });
      out += T(400, `どうして <tspan fill="${HD.R}">みぎきき</tspan>の ひとが`, t0 + 0.6);
      out += T(570, `こんなに おおいの？`, t0 + 1.1);
      out += pop(g(handI(-1), { x: -120, s: 0.42 }) + g(handI(1, HD.skin, HD.R), { x: 120, s: 0.5 }), t, t0 + 1.8, 960, 790);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'みぎききの ひとは どれくらい？', { size: 64, w: 900 }), t, 0.3, 820, 215);
    const opts = [['①', '10にんの うち 9にん', 9], ['②', '10にんの うち 5にん', 5], ['③', '10にん みんな', 10]];
    const cur = curLine();
    opts.forEach(([n, s, k], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }) + g(dots10(k), { x: 390 }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(g(`<circle r="14" fill="${HD.R}"/>` + text(26, 2, 'みぎきき', { size: 36, w: 900, anchor: 'start', fill: HD.R }) + `<circle cx="230" r="14" fill="${HD.L}"/>` + text(256, 2, 'ひだりきき', { size: 36, w: 900, anchor: 'start', fill: HD.L })), t, cue(1) - 0.2, 1080, 284);
    out += pop(`<g transform="scale(0.8)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1710, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 10人に9人が右きき
SCENES.push({
  id: 'ratio',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    const X0 = 285, GAP = 150, PY = 420;
    for (let i = 0; i < 10; i++) {
      const ck = prog(t, cue(1) + L(1) * 0.12 + (i < 9 ? i * 0.12 : L(1) * 0.45), 0.3);
      out += pop(personI(mix(HD.gray, i < 9 ? HD.R : HD.L, ck)), t, cue(0) + 0.1 + i * 0.1, X0 + i * GAP, PY, { s: 0.9, d: 0.4 });
    }
    out += pop(text(0, 0, 'せかいの ひとの およそ 9わりが みぎきき', { size: 54, w: 900 }), t, cue(0) + L(0) * 0.4, 960, 180);
    const b1 = prog(t, cue(1) + L(1) * 0.3, 0.4), b2 = prog(t, cue(1) + L(1) * 0.6, 0.4);
    out += g(`<path d="M ${X0 - 50} ${PY + 24} v 16 H ${X0 + 8 * GAP + 50} v -16" fill="none" stroke="${HD.R}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(X0 + 4 * GAP, PY + 84, 'みぎきき 9にん', { size: 50, w: 900, fill: HD.R }), { o: b1 });
    out += g(`<path d="M ${X0 + 9 * GAP - 50} ${PY + 24} v 16 h 100 v -16" fill="none" stroke="${HD.L}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(X0 + 9 * GAP - 10, PY + 84, 'ひだりきき 1にん', { size: 44, w: 900, fill: HD.L }), { o: b2 });
    // 200万人以上の調査
    const cO = prog(t, cue(2) - 0.1, 0.4);
    if (cO > 0) {
      const bw = 1300, bk = eo(prog(t, cue(2) + L(2) * 0.55, 1.0));
      let c = text(0, -70, '200まんにんより おおくの ひとの ちょうさ（2020ねん）', { size: 42, w: 900 });
      c += `<rect x="${-bw / 2}" y="-30" width="${bw}" height="60" rx="18" fill="${HD.R}"/><rect x="${bw / 2 - bw * 0.106 * bk}" y="-30" width="${bw * 0.106 * bk}" height="60" rx="18" fill="${HD.L}"/>`;
      c += g(text(bw / 2, 78, 'ひだりきき やく 10.6パーセント', { size: 48, w: 900, fill: HD.L, anchor: 'end' }), { o: prog(t, cue(2) + L(2) * 0.6, 0.4) });
      out += g(c, { x: 960, y: 690, o: cO });
    }
    return out;
  },
});

// 4. 右手は、脳の左がわが動かす（上から見た図。前が上）
SCENES.push({
  id: 'brain',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    const X = 800, Y = 470;
    const cL = prog(t, cue(2) + L(2) * 0.02, 0.5), cR = prog(t, cue(2) + L(2) * 0.5, 0.5);
    const crossK = eo(prog(t, cue(1) + L(1) * 0.3, 1.2));
    let f = '';
    // うで・手・かた
    [-1, 1].forEach(sd => {
      const col = sd === 1 ? mix(HD.skinL, HD.R, cL) : mix(HD.skinL, HD.L, cR);
      f += `<path d="M ${sd * 250} 60 Q ${sd * 390} 40 ${sd * 400} -150" fill="none" stroke="${HD.skinL}" stroke-width="74" stroke-linecap="round"/><path d="M ${sd * 250} 60 Q ${sd * 390} 40 ${sd * 400} -150" fill="none" stroke="${HD.skin}" stroke-width="60" stroke-linecap="round"/>`;
      f += g(handI(sd, HD.skin, col), { x: sd * 400, y: -250, s: 0.5 });
    });
    f += `<ellipse cx="0" cy="70" rx="300" ry="100" fill="${C.redUi}"/>`;
    f += `<circle cx="-158" cy="0" r="26" fill="${HD.skin}"/><circle cx="158" cy="0" r="26" fill="${HD.skin}"/><path d="M -22 -150 Q 0 -196 22 -150 Z" fill="${HD.skin}"/><circle r="160" fill="${HD.skin}" filter="url(#shadow)"/>`;
    f += g(brainTop(mix(HD.brain, HD.R, cL * 0.85), mix(HD.brain, HD.L, cR * 0.85), 1.15), { o: prog(t, cue(0) + L(0) * 0.4, 0.5) });
    // 入れかわってつながる線
    if (crossK > 0) {
      const P = sd => `M ${-sd * 60} 20 C ${-sd * 60} 150 ${sd * 40} 90 ${sd * 250} 70 Q ${sd * 396} 44 ${sd * 400} -170`;
      [[1, HD.R, cL], [-1, HD.L, cR]].forEach(([sd, col, hi]) => {
        f += `<path d="${P(sd)}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="${100 * crossK} 100" opacity="0.9"/><path d="${P(sd)}" fill="none" stroke="${col}" stroke-width="${8 + 4 * hi}" stroke-linecap="round" pathLength="100" stroke-dasharray="${100 * crossK} 100"/>`;
        if (hi > 0.5) f += `<path d="${P(sd)}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="6 94" stroke-dashoffset="${-((t * 60) % 100)}" opacity="0.95"/>`;
      });
    }
    out += pop(f, t, 0.2, X, Y, { d: 0.5 });
    out += pop(text(0, 0, 'うえから みた ところ', { size: 38, w: 700, fill: C.muted }), t, 0.6, X, Y + 220);
    out += pop(badge('ひだりて', { fill: HD.L, size: 44 }), t, 0.7, X - 590, Y - 250);
    out += pop(badge('みぎて', { fill: HD.R, size: 44 }), t, 0.8, X + 400, Y - 400);
    out += pop(text(0, 0, 'どこが うごかす？', { size: 56, w: 900 }), t, cue(0) + L(0) * 0.3, 1580, 370, { end: cue(1) + 0.2 });
    out += pop(badge('さゆうが いれかわって つながる', { fill: C.accent, size: 40 }), t, cue(1) + L(1) * 0.5, 1540, 610, { end: cue(2) + 0.2 });
    out += pop(`<circle cx="-250" r="22" fill="${HD.R}"/>` + text(-210, 2, 'のうの ひだりがわ → みぎて', { size: 42, w: 900, anchor: 'start', fill: HD.R }), t, cue(2) + L(2) * 0.1, 1520, 350);
    out += pop(`<circle cx="-250" r="22" fill="${HD.L}"/>` + text(-210, 2, 'のうの みぎがわ → ひだりて', { size: 42, w: 900, anchor: 'start', fill: HD.L }), t, cue(2) + L(2) * 0.55, 1520, 440);
    out += kidShow('S', t, 1720, 840, { s: 0.5, start: cue(3) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 5. 遺伝で決まるのは、およそ4分の1
SCENES.push({
  id: 'genes',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    // 親と子
    const aO = win(t, cue(0), cue(1) - 0.1, 0.4);
    if (aO > 0) {
      let a = pop(personI(HD.R), t, cue(0) + 0.1, 760, 600, { s: 1.5 }) + pop(personI(HD.L), t, cue(0) + 0.3, 1000, 600, { s: 1.5 });
      a += pop(personI(HD.gray), t, cue(0) + L(0) * 0.35, 1250, 600, { s: 0.95 });
      a += pop(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), t, cue(0) + L(0) * 0.55, 1250, 330);
      a += pop(text(0, 0, 'おやから うけつぐ？', { size: 56, w: 900 }), t, cue(0) + L(0) * 0.3, 960, 190);
      out += g(a, { o: aO });
    }
    // ふたご
    const bO = prog(t, cue(1) - 0.1, 0.4);
    if (bO > 0) {
      let b = '';
      for (let i = 0; i < 12; i++) { const x = 180 + (i % 4) * 190, y = 330 + Math.floor(i / 4) * 170, c = ['#7fb7a3', '#c59bd6', '#e3a35a', '#7aa8d8'][i % 4]; b += pop(g(personI(c), { x: -30, s: 0.62 }) + g(personI(c), { x: 30, s: 0.62 }), t, cue(1) + 0.1 + i * 0.07, x, y, { d: 0.35 }); }
      b += pop(text(0, 0, 'ふたごの かぞく', { size: 50, w: 900 }), t, cue(1) + L(1) * 0.15, 465, 170);
      b += pop(badge('2まん5せんくみより おおく しらべた', { fill: C.blueUi, size: 40 }), t, cue(1) + L(1) * 0.45, 465, 740);
      // 円グラフ
      const PX = 1380, PY = 440, R = 230, pk = eo(prog(t, cue(2) + 0.2, 0.9)), a1 = -Math.PI / 2 + Math.PI / 2 * pk;
      let p = `<circle r="${R + 14}" fill="#fff" filter="url(#shadow)"/><circle r="${R}" fill="${mix('#e9e2d2', '#8fc7a6', prog(t, cue(3) + 0.2, 0.5))}"/>`;
      if (pk > 0) p += `<path d="M 0 0 L 0 ${-R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z" fill="${C.ochre}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`;
      p += g(text(R * 0.42, -R * 0.42, 'いでん', { size: 44, w: 900, fill: '#fff' }), { o: prog(t, cue(2) + 0.9, 0.3) });
      p += g(text(-30, 60, 'そだちや', { size: 46, w: 900 }) + text(-30, 122, 'たいけんなど', { size: 46, w: 900 }), { o: prog(t, cue(3) + 0.3, 0.4) });
      b += pop(p, t, cue(2) - 0.1, PX, PY, { d: 0.5 });
      b += pop(badge('いでんは やく 4ぶんの1', { fill: C.ochre, size: 46 }), t, cue(2) + L(2) * 0.45, PX, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 小さいころに、好きな手が決まってくる
SCENES.push({
  id: 'age',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    out += pop(text(0, 0, 'すきな てが ある こ', { size: 60, w: 900 }), t, cue(0) + 0.2, 640, 190);
    out += pop(badge('おなじ こども 38にんを おいかけた', { fill: C.blueUi, size: 38 }), t, cue(1) + L(1) * 0.05, 1460, 190);
    const BX = 620, BW = 900;
    const row = (y, face, lab, pct, st, col) => {
      const k = eo(prog(t, st, 1.2));
      let r = pop(face, t, cue(0) + 0.4 + (y > 500 ? 0.3 : 0), 240, y) + pop(text(0, 0, lab, { size: 44, w: 900 }), t, cue(0) + 0.6 + (y > 500 ? 0.3 : 0), 240, y + 146);
      const bo = prog(t, st - 0.3, 0.3);
      r += g(`<rect x="${BX}" y="${y - 40}" width="${BW}" height="80" rx="22" fill="#ebe4d4"/><rect x="${BX}" y="${y - 40}" width="${Math.max(BW * pct / 100 * k, 1)}" height="80" rx="22" fill="${col}"/>` + text(BX + BW * pct / 100 * k + (pct > 80 ? -30 : 30), y + 2, Math.round(pct * k) + 'パーセント', { size: 54, w: 900, anchor: pct > 80 ? 'end' : 'start', fill: pct > 80 ? '#fff' : C.ink }), { o: bo });
      return r;
    };
    out += row(340, g(faceI(84, '#4b3226', true)) + g(handI(1), { x: 96, y: 50, s: 0.22, r: 20 }), '6〜14かげつ', 39, cue(1) + L(1) * 0.7, '#e3a35a');
    out += row(640, g(faceI(96)) + g(handI(1, HD.skin, HD.R), { x: 108, y: 56, s: 0.26, r: 20 }), '1さいはん〜2さい', 97, cue(2) + L(2) * 0.45, '#5fae7a');
    return out;
  },
});

// 7. サルの仲間41種とくらべる
SCENES.push({
  id: 'primates',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    // A 41種
    const aO = win(t, cue(0), cue(2) - 0.2, 0.4);
    if (aO > 0) {
      const furs = [['#8a5a3a', '#e8c9a8'], ['#4a4a4f', '#8d8d94'], ['#c98a3c', '#f3dcb8'], ['#6b4a3a', '#e2b596'], ['#9a9a9a', '#f0e2d0'], ['#b5651d', '#f3d2a8'], ['#5a3a2a', '#d9b08a']];
      let a = '';
      furs.forEach(([f, s], i) => { a += pop(apeI(f, s), t, cue(0) + L(0) * 0.3 + i * 0.12, 300 + i * 170, 260, { s: 0.95, d: 0.4 }); });
      a += pop(g(faceI(58)), t, cue(0) + L(0) * 0.3 + 0.9, 300 + 7 * 170, 260);
      a += pop(text(0, 0, '…', { size: 80, w: 900, fill: C.muted }), t, cue(0) + L(0) * 0.3 + 1.0, 1640, 250);
      a += pop(badge('ヒトを ふくむ サルの なかま 41しゅ', { fill: C.accent, size: 46 }), t, cue(0) + L(0) * 0.65, 960, 400);
      // つつのテスト
      const tO = prog(t, cue(1) - 0.1, 0.4);
      if (tO > 0) {
        let c = card(1100, 310);
        c += `<rect x="-330" y="-90" width="420" height="110" rx="55" fill="#dfeef5" stroke="#8fb3c6" stroke-width="8"/><ellipse cx="90" cy="-35" rx="20" ry="55" fill="#c5dfea" stroke="#8fb3c6" stroke-width="8"/>`;
        [[-250, -30], [-200, -44], [-170, -18]].forEach(([x, y]) => { c += `<circle cx="${x}" cy="${y}" r="20" fill="#e9a03c" stroke="#b9741c" stroke-width="4"/>`; });
        const rk = 0.5 + 0.5 * Math.sin((t - cue(1)) * 2.4);
        c += `<g transform="translate(${lerp(330, 130, rk)} -35)"><rect x="-20" y="-28" width="240" height="56" rx="28" fill="#8a5a3a"/><rect x="-110" y="-12" width="120" height="24" rx="12" fill="#8a5a3a"/></g>`;
        c += text(0, 92, 'つつの たべものを どっちの てで かきだす？', { size: 42, w: 900 });
        a += g(c, { x: 960, y: 650, o: tO });
      }
      out += g(a, { o: aO });
    }
    // B ひだりより ←→ みぎより
    const bO = prog(t, cue(2) - 0.1, 0.4);
    if (bO > 0) {
      const AY = 450, X1 = 260, X2 = 1660;
      let b = `<line x1="${X1}" y1="${AY}" x2="${X2}" y2="${AY}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M ${X1 + 26} ${AY - 20} L ${X1} ${AY} L ${X1 + 26} ${AY + 20} M ${X2 - 26} ${AY - 20} L ${X2} ${AY} L ${X2 - 26} ${AY + 20}" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += `<line x1="960" y1="${AY - 26}" x2="960" y2="${AY + 26}" stroke="${C.ink}" stroke-width="6"/>` + text(960, AY + 64, 'まんなか', { size: 36, w: 700, fill: C.muted });
      b += text(X1 + 20, AY + 64, 'ひだりより', { size: 44, w: 900, fill: HD.L, anchor: 'start' }) + text(X2 - 20, AY + 64, 'みぎより', { size: 44, w: 900, fill: HD.R, anchor: 'end' });
      const mark = (x, icon, lab, st, big) => { const k = eo(prog(t, st, 0.9)), xx = lerp(960, x, k); return pop(`<line x1="0" y1="${big ? 86 : 70}" x2="0" y2="${AY - (AY - 150)}" stroke="${C.ink}" stroke-width="0"/>` + icon + text(0, big ? -110 : -88, lab, { size: big ? 48 : 38, w: 900, fill: big ? HD.R : C.ink }) + `<path d="M -14 ${big ? 92 : 72} L 0 ${big ? 112 : 92} L 14 ${big ? 92 : 72} Z" fill="${big ? HD.R : C.ink}"/>`, t, st - 0.1, xx, AY - (big ? 130 : 110), { d: 0.4 }); };
      b += mark(1050, g(apeI('#5a3a2a', '#d9b08a'), { s: 0.9 }), 'チンパンジー', cue(2) + L(2) * 0.05, false);
      b += mark(1290, g(apeI('#4a4a4f', '#8d8d94'), { s: 0.9 }), 'ゴリラ', cue(2) + L(2) * 0.18, false);
      b += mark(1560, g(faceI(78)), 'ヒト', cue(2) + L(2) * 0.55, true);
      b += pop(badge('ヒトほど みぎに かたよった なかまは いない', { fill: HD.R, size: 44 }), t, cue(2) + L(2) * 0.7, 700, 165);
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 1500, 960, { s: 0.75, start: cue(3) - 0.1, n: 0, side: 'left' });
    return out;
  },
});

// 8. 2本の足と大きな脳。でも、まだ全部はわかっていない
SCENES.push({
  id: 'why',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    out += pop(badge('けんきゅうチームの かんがえ', { fill: C.blueUi, size: 48, pad: 44 }), t, cue(0) + 0.2, 820, 170);
    out += pop(text(0, 0, 'どうして みぎききが おおい？', { size: 64, w: 900 }), t, cue(0) + L(0) * 0.35, 960, 460, { end: cue(1) - 0.1 });
    const CY = 480, c1 = prog(t, cue(1) + L(1) * 0.03, 0.4), c2 = prog(t, cue(1) + L(1) * 0.42, 0.4);
    if (c1 > 0) {
      let c = `<clipPath id="wc"><rect x="-280" y="-210" width="560" height="330" rx="24"/></clipPath>` + card(600, 500) + `<g clip-path="url(#wc)"><rect x="-280" y="-210" width="560" height="330" fill="#dff0e6"/><rect x="-280" y="80" width="560" height="40" fill="#8fc78a"/>`;
      c += g(walkerI(t), { x: -310 + ((t - cue(1) + 6) * 34) % 620, y: 84, s: 0.95 }) + `</g>` + text(0, 180, '2ほんの あしで あるく', { size: 46, w: 900 });
      out += g(c, { x: 480, y: CY, o: c1, s: lerp(0.95, 1, eo(c1)) });
    }
    if (c2 > 0) {
      const gk = eo(prog(t, cue(1) + L(1) * 0.5, 1.4));
      let c = card(600, 500) + `<rect x="-280" y="-210" width="560" height="330" rx="24" fill="#fdeef0"/>`;
      c += g(brainTop(HD.brain, HD.brain, lerp(0.55, 1.2, gk)), { y: -45 }) + text(0, 180, 'のうが おおきく なった', { size: 46, w: 900 });
      out += g(c, { x: 1160, y: CY, o: c2, s: lerp(0.95, 1, eo(c2)) });
    }
    out += pop(text(0, 0, '＋', { size: 110, w: 900, fill: C.ochre }), t, cue(1) + L(1) * 0.42, 820, CY - 20);
    const rk = prog(t, cue(1) + L(1) * 0.7, 0.4);
    if (rk > 0) {
      out += g(`<path d="M 1480 ${CY} H 1560 M 1534 ${CY - 28} L 1562 ${CY} L 1534 ${CY + 28}" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(handI(1, HD.skin, HD.R), { x: 1720, y: CY - 60, s: 0.6 }) + text(1720, CY + 140, 'みぎききが', { size: 44, w: 900, fill: HD.R }) + text(1720, CY + 196, 'おおい？', { size: 44, w: 900, fill: HD.R }), { o: rk });
    }
    out += pop(badge('でも、まだ ぜんぶは わかっていない', { fill: C.redUi, size: 50, pad: 44 }), t, cue(2) + L(2) * 0.3, 820, 790);
    return out;
  },
});

// 9. 正解と、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, '10にんの うち 9にん', { size: 60, w: 900, anchor: 'start' }) + g(dots10(9, 14, 34), { x: 400 }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['のうと ては はんたいに つながる', C.accent], ['いでんは やく 4ぶんの1', C.ochre], ['りゆうは まだ ぜんぶは わからない', C.redUi]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const ball = `<circle r="42" fill="${C.red}" stroke="#fff" stroke-width="6"/><path d="M -30 -6 Q 0 -30 30 -6" fill="none" stroke="#fff" stroke-width="5"/>`;
      const tbl = `<rect x="-42" y="-36" width="84" height="72" rx="8" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M -42 -12 H 42 M -42 12 H 42 M -14 -36 V 36 M 14 -36 V 36" stroke="${C.ink}" stroke-width="4"/>`;
      const items = [
        [ball, 'ボール・スプーン・はさみ・はみがき', C.ink],
        [tbl, 'かぞくで どっちの てか ひょうに しよう', C.ink],
        [okMark(42), 'みぎてでも ひだりてでも どっちでも いい', C.ink],
        [okMark(42), 'ひだりききは まちがいじゃ ない', C.accent],
        [warnIcon(0.9), 'はさみは おとなと いっしょに', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(80, 2, s, { size: 42, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 320 + i * 110);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1640, 270, { s: 0.6 });
      // 家族の表
      const TX = 1500, TY = 580, st = cue(2) + 0.2;
      let tb = `<rect x="-250" y="-200" width="500" height="400" rx="24" fill="#fff" filter="url(#shadow)"/>`;
      ['#4b3226', '#7a5a3a', '#2f2f35'].forEach((h, j) => { tb += g(faceI(30, h), { x: -40 + j * 100, y: -150 }); });
      ['ボール', 'スプーン', 'はさみ', 'はブラシ'].forEach((s, i) => {
        const y = -80 + i * 68;
        tb += `<line x1="-230" y1="${y - 34}" x2="230" y2="${y - 34}" stroke="${C.line}" stroke-width="4"/>` + text(-225, y + 2, s, { size: 32, w: 900, anchor: 'start' });
        [0, 1, 2].forEach(j => { const k = prog(t, st + 0.5 + (i * 3 + j) * 0.3, 0.3), left = j === 1 || (j === 2 && i === 0); if (k > 0) tb += g(`<circle r="20" fill="${left ? HD.L : HD.R}"/>` + text(0, 2, left ? 'ひ' : 'み', { size: 24, w: 900, fill: '#fff' }), { x: -40 + j * 100, y, s: Math.max(back(k), 0.001) }); });
      });
      b += pop(tb, t, st, TX, TY);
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「みぎきき」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
