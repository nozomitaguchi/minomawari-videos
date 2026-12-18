
// ---------- この動画の絵の道具（耳・脳・音の線） ----------
const SKIN = '#f6d6bd', SKIN2 = '#ecc0a2', HAIRK = '#4b3226', HAIRC = '#3a2a22', NIGHT = '#1b2536', RING = '#f0b429', CALM = '#3f9a63', WARN = '#d8563f';
const bgRect = (col = C.paper) => `<rect width="1920" height="1080" fill="${col}"/>`;
const titleBar = (str, t, start = 0.3, y = 150, size = 64) => pop(text(0, 0, str, { size, w: 900 }), t, start, 960, y);
const person = (col) => `<circle cy="-16" r="15" fill="${col}"/><path d="M -22 30 Q -22 4 0 4 Q 22 4 22 30 Z" fill="${col}"/>`;
// 耳（横から見たところ。まん中が原点）
const earShape = () => `<path d="M 6 -128 C 92 -138 132 -62 122 12 C 114 72 74 92 54 132 C 34 164 -22 152 -26 110 C -42 60 -74 0 -44 -72 C -30 -106 -14 -124 6 -128 Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="9"/>
  <path d="M 14 -86 C 68 -92 94 -44 86 0 C 80 38 52 52 42 84" fill="none" stroke="#d99f84" stroke-width="11" stroke-linecap="round"/>
  <path d="M 6 -34 C 40 -44 58 -12 42 14 C 32 28 16 30 14 52" fill="none" stroke="#d99f84" stroke-width="11" stroke-linecap="round"/>`;
// 脳（まん中が原点）
const brain = (glow = 0) => (glow > 0 ? `<ellipse cx="0" cy="-10" rx="190" ry="150" fill="${RING}" opacity="${0.5 * glow}" filter="url(#glow)"/>` : '') +
  `<path d="M -118 24 C -160 -40 -116 -112 -44 -112 C -12 -146 62 -136 84 -102 C 146 -102 168 -30 136 12 C 158 64 94 104 42 84 C 0 114 -74 104 -86 62 C -116 62 -128 44 -118 24 Z" fill="#f5b8bd" stroke="#dd8f97" stroke-width="9" stroke-linejoin="round"/>
  <path d="M -70 -50 C -40 -80 -10 -40 20 -66 M 30 -20 C 60 -50 90 -20 110 -40 M -80 20 C -50 0 -30 40 0 14 M 20 44 C 44 24 70 50 96 30" fill="none" stroke="#dd8f97" stroke-width="8" stroke-linecap="round"/>`;
// 音の線：なめらかな波 / ざわざわした線
function wave(x0, x1, y, amp, wl, ph, col, sw = 8) {
  let d = ''; for (let x = x0; x <= x1; x += 6) d += `${x === x0 ? 'M' : 'L'} ${x} ${(y + Math.sin((x - x0) / wl * Math.PI * 2 + ph) * amp).toFixed(1)} `;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function noiseLine(x0, x1, y, amp, seed, col, sw = 7) {
  let d = '', i = 0; for (let x = x0; x <= x1; x += 14) { d += `${i ? 'L' : 'M'} ${x} ${(y + (rnd(i + seed * 13.1, 2) - 0.5) * 2 * amp).toFixed(1)} `; i++; }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// 耳に入ってくる音（弧）
const arcs = (n, o = 1, col = C.blueUi) => [0, 1, 2].slice(0, n).map(i => `<path d="M ${-40 - i * 44} ${-50 - i * 22} Q ${-70 - i * 50} 0 ${-40 - i * 44} ${50 + i * 22}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${o}"/>`).join('');
// 「キーン」の文字と細い波
const kiin = (t, { size = 70, col = RING, w = 260 } = {}) => text(0, 0, 'キーン', { size, w: 900, fill: col }) + wave(-w / 2, w / 2, size * 0.85, 9, 26, -t * 14, col, 6);

// 1. つかみ：夜、しーんと静かなとき
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    let out = bgRect(NIGHT) + stars(5, 40);
    // まど
    out += `<rect x="1280" y="150" width="380" height="330" rx="18" fill="#2c3d5e" stroke="#46587c" stroke-width="14"/><line x1="1470" y1="150" x2="1470" y2="480" stroke="#46587c" stroke-width="10"/><line x1="1280" y1="315" x2="1660" y2="315" stroke="#46587c" stroke-width="10"/>`;
    out += `<path d="M 1590 200 A 54 54 0 1 0 1590 300 A 42 42 0 1 1 1590 200 Z" fill="#f6dc8a"/>`;
    // ふとん
    out += `<rect x="250" y="640" width="1120" height="150" rx="40" fill="#3b4c70"/>`;
    out += `<rect x="270" y="520" width="300" height="150" rx="60" fill="#e9eef7"/>`;
    const br = Math.sin(t * 1.4) * 6;
    out += `<circle cx="430" cy="545" r="96" fill="${SKIN}"/><path d="M 334 545 Q 330 440 430 440 Q 530 440 526 545 Q 500 480 430 486 Q 360 480 334 545 Z" fill="${HAIRK}"/>`;
    const awake = t > cue(1) - 0.3;
    out += awake ? `<ellipse cx="400" cy="560" rx="10" ry="14" fill="${HAIRC}"/><ellipse cx="462" cy="560" rx="10" ry="14" fill="${HAIRC}"/><ellipse cx="431" cy="598" rx="9" ry="7" fill="#8e3b33"/>`
      : `<path d="M 388 562 Q 400 570 412 562 M 450 562 Q 462 570 474 562" fill="none" stroke="${HAIRC}" stroke-width="5" stroke-linecap="round"/><path d="M 420 596 Q 431 604 442 596" fill="none" stroke="${HAIRC}" stroke-width="5" stroke-linecap="round"/>`;
    out += `<circle cx="524" cy="556" r="20" fill="${SKIN}" stroke="${SKIN2}" stroke-width="5"/>`;
    out += `<path d="M 500 ${640 + br} Q 900 ${560 + br} 1370 ${640} L 1370 800 Q 1370 830 1340 830 L 290 830 Q 250 830 250 790 L 250 700 Q 380 ${690 + br} 500 ${640 + br} Z" fill="#6f8fc4"/>`;
    out += `<path d="M 560 720 q 30 -30 60 0 M 800 700 q 30 -30 60 0 M 1040 730 q 30 -30 60 0" fill="none" stroke="#8fabd8" stroke-width="8" stroke-linecap="round"/>`;
    // しーん
    const s1 = win(t, cue(0) + 1.6, cue(1) + 0.2, 0.5);
    out += g(text(0, 0, 'しーん…', { size: 96, w: 900, fill: '#93a4c4' }), { x: 900, y: 300 + Math.sin(t) * 6, o: s1 });
    // キーン
    const kk = prog(t, cue(1) + 0.4, 0.5);
    if (kk > 0) {
      out += g(arcs(3, 0.9, RING), { x: 590, y: 556, s: -0.7 - 0.06 * Math.sin(t * 8), o: kk });
      out += g(kiin(t, { size: 84 }), { x: 880, y: 470 + Math.sin(t * 3) * 5, o: kk, s: Math.max(back(kk), 0.001) });
    }
    out += kidShow('S', t, 1790, 1010, { s: 0.55, start: cue(2) - 0.9, n: 0, side: 'left' });
    const qk = prog(t, cue(3) + 1.0, 0.4);
    out += g(text(0, 0, '？', { size: 180, w: 900, fill: RING }), { x: 1130, y: 420, o: qk, s: Math.max(back(qk), 0.001), r: 8 });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">しーん</tspan>と しずかな とき、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">「<tspan fill="#d9960c">キーン</tspan>」は なぜ きこえる？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(earShape(), { s: 0.7 }) + g(arcs(2, 1, RING), { x: -70, s: 0.8 }), t, t0 + 1.8, 980, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = bgRect() + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'みみの なかに くうきが たまるから'], ['②', 'とおくの おとが とどくから'], ['③', 'のうが ボリュームを あげるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('B', t, 1700, 900, { s: 0.74, start: 0.1, n: 0, bubble: false, enter: 'pop', pose: 'think', mouth: 'flat', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 音のない部屋（無響室）で、多くの人が聞く
SCENES.push({
  id: 'room',
  draw(t) {
    let out = bgRect() + topBadge();
    const dark = eio(prog(t, cue(3) + (cueE(3) - cue(3)) * 0.35, 1.0));
    // 左：無響室
    let r = `<rect x="-360" y="-280" width="720" height="560" rx="26" fill="#efe9da" stroke="#b9ad92" stroke-width="12"/>`;
    for (let i = 0; i < 9; i++) {
      const x = -340 + i * 85;
      r += `<path d="M ${x - 30} -268 L ${x} -200 L ${x + 30} -268 Z" fill="#cdbf9f"/>`;
      if (i < 7) { const y = -230 + i * 76; r += `<path d="M -348 ${y - 30} L -280 ${y} L -348 ${y + 30} Z" fill="#cdbf9f"/><path d="M 348 ${y - 30} L 280 ${y} L 348 ${y + 30} Z" fill="#cdbf9f"/>`; }
    }
    r += `<rect x="-360" y="210" width="720" height="70" fill="#d9cfb8"/>`;
    r += `<rect x="-58" y="120" width="116" height="20" rx="8" fill="#8a7a5c"/><rect x="-50" y="140" width="14" height="80" fill="#8a7a5c"/><rect x="36" y="140" width="14" height="80" fill="#8a7a5c"/>`;
    r += g(person(C.blueUi), { y: 40, s: 3.4 });
    r += `<rect x="-360" y="-280" width="720" height="560" rx="26" fill="${NIGHT}" opacity="${0.6 * dark}"/>`;
    const hear = prog(t, cue(2) + (cueE(2) - cue(2)) * 0.45, 0.4) * (1 - prog(t, cue(3) - 0.3, 0.3)) + prog(t, cue(4) + (cueE(4) - cue(4)) * 0.5, 0.4);
    if (hear > 0) r += g(kiin(t, { size: 50, w: 180 }), { x: 170, y: -80, o: clamp(hear), r: -6 });
    out += pop(r, t, 0.3, 480, 440);
    out += pop(badge('むきょうしつ（おとを はねかえさない へや）', { fill: C.blueUi, size: 34, pad: 28 }), t, cue(0) + 1.6, 480, 768);
    // 右：1953年
    const A = win(t, cue(1) - 0.2, cue(3) - 0.1, 0.4);
    if (A > 0) {
      let a = pop(badge('1953ねん アメリカの じっけん', { fill: C.ochre, size: 42 }), t, cue(1), 1380, 250);
      const st = cue(2) + 0.6;
      for (let i = 0; i < 10; i++) {
        const on = i < 9 ? prog(t, st + i * 0.12, 0.25) : 0;
        a += pop(g(person(mix('#b9c2c9', '#d9960c', on)), { s: 1.6 }) + (i === 8 ? '' : ''), t, cue(1) + 0.5 + i * 0.06, 1047 + i * 74, 420, { d: 0.3 });
      }
      a += pop(text(0, 0, '9わり いじょうの ひとが', { size: 58, w: 900 }), t, st + 0.8, 1380, 580);
      a += pop(text(0, 0, '「キーン」などを きいた', { size: 58, w: 900, fill: '#d9960c' }), t, st + 1.2, 1380, 670);
      out += g(a, { o: A });
    }
    // 右：2022年
    const B = prog(t, cue(3) - 0.1, 0.4);
    if (B > 0) {
      let b = pop(badge('2022ねん ベルギーの けんきゅう', { fill: C.blueUi, size: 42 }), t, cue(3), 1380, 250);
      // 4分のタイマー
      const tk = eio(prog(t, cue(3) + (cueE(3) - cue(3)) * 0.6, Math.max(1.5, cue(4) - cue(3) - (cueE(3) - cue(3)) * 0.6 + 1.0)));
      const ang = tk * Math.PI * 2, R = 78;
      let cl = `<circle r="${R + 14}" fill="#fff" stroke="${C.ink}" stroke-width="10"/>`;
      if (tk > 0.001) cl += `<path d="M 0 0 L 0 ${-R} A ${R} ${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${(Math.sin(ang) * R).toFixed(1)} ${(-Math.cos(ang) * R).toFixed(1)} Z" fill="${C.blueSoft}"/>`;
      if (tk > 0.999) cl += `<circle r="${R}" fill="${C.blueSoft}"/>`;
      cl += `<line x1="0" y1="0" x2="${(Math.sin(ang) * (R - 10)).toFixed(1)}" y2="${(-Math.cos(ang) * (R - 10)).toFixed(1)}" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><circle r="9" fill="${C.ink}"/><rect x="-16" y="${-R - 36}" width="32" height="22" rx="6" fill="${C.ink}"/>`;
      b += pop(cl, t, cue(3) + 0.6, 1130, 430);
      b += pop(text(0, -30, 'くらい へやに ひとりで', { size: 44, w: 900, anchor: 'start' }) + text(0, 40, Math.min(4, Math.floor(tk * 4 + 0.02)) + 'ふん すわる', { size: 56, w: 900, fill: C.blueUi, anchor: 'start' }), t, cue(3) + 0.9, 1270, 430);
      // 74%
      const pk = eo(prog(t, cue(4) + (cueE(4) - cue(4)) * 0.3, 1.6));
      const pO = prog(t, cue(4) - 0.1, 0.4);
      b += g(text(1040, 570, '77にんの うち', { size: 46, w: 900, anchor: 'start' }) + text(1720, 570, Math.round(74 * pk) + '%', { size: 92, w: 900, fill: '#d9960c', anchor: 'end' }) +
        `<rect x="1040" y="620" width="680" height="54" rx="14" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/><rect x="1040" y="620" width="${Math.max(0.001, 680 * 0.74 * pk)}" height="54" rx="14" fill="#e0a21a"/>`, { o: pO });
      out += g(b, { o: B });
    }
    out += kidShow('B', t, 1790, 1050, { s: 0.5, start: cue(5) - 0.9, n: 0, side: 'left' });
    return out;
  },
});

// 4. 聞こえた音はいろいろ
SCENES.push({
  id: 'sounds',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('きこえた おとは いろいろ', t, 0.4, 170, 68);
    const mid = cue(2) + (cueE(2) - cue(2)) * 0.45;
    const cards = [
      ['ジー', '#7c8a96', cue(1) - 0.1, 'ざわざわ した おと', (o) => noiseLine(-170, 170, 60, 44, Math.floor(t * 12), '#7c8a96')],
      ['キーン', '#d9960c', cue(2) - 0.1, 'ひとつの たかさの おと', () => wave(-170, 170, 60, 30, 26, -t * 16, '#d9960c', 7)],
      ['ブーン', C.blueUi, mid, 'ひとつの たかさの おと', () => wave(-170, 170, 60, 44, 120, -t * 7, C.blueUi, 9)],
    ];
    cards.forEach(([name, col, st, sub, draw], i) => {
      const body = card(480, 470) + text(0, -120, '「' + name + '」', { size: 100, w: 900, fill: col }) + draw() + text(0, 176, sub, { size: 40, w: 700, fill: C.muted });
      out += pop(body, t, st, 400 + i * 560, 480, { d: 0.5 });
    });
    out += pop(badge('いちばん おおい', { fill: C.redUi, size: 36, pad: 26 }), t, cue(1) + 1.0, 400, 240);
    out += chipsRow([['ちいさな おと', C.blueUi], ['いやな かんじは すくない', CALM]], t, 960, 790, { size: 42, gap: 40, start: cue(3) + 0.6, step: 1.6 });
    return out;
  },
});

// 5. 脳が「ボリューム」を上げる？（有力な考え。まだ研究中）
SCENES.push({
  id: 'gain',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('どうして きこえるの？', t, 0.4, 150, 68);
    const quiet = prog(t, cue(1) + (cueE(1) - cue(1)) * 0.55, 1.0);       // まわりの音がとだえる
    const strong = eio(prog(t, cue(2) + (cueE(2) - cue(2)) * 0.5, 1.6));   // はたらきが強まる
    const vol = eio(prog(t, cue(3) + 0.4, 2.4));                            // ボリュームが上がる
    const hear = prog(t, cue(3) + (cueE(3) - cue(3)) * 0.45, 0.5);
    const EX = 330, EY = 520, BX = 1560, BY = 500;
    // 道すじ
    const pO = prog(t, cue(0) + 1.2, 0.5);
    out += `<path d="M ${EX + 150} ${EY} C 760 ${EY + 110} 1040 ${EY - 130} ${BX - 210} ${BY}" fill="none" stroke="${mix('#ddd2b8', '#f2c75a', strong)}" stroke-width="${26 + 16 * strong}" stroke-linecap="round" opacity="${pO}"/>`;
    const P = k => { const a = [EX + 150, EY], b = [760, EY + 110], c = [1040, EY - 130], d = [BX - 210, BY], u = 1 - k; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * k * b[i] + 3 * u * k * k * c[i] + k * k * k * d[i]); };
    const nDot = 3 + Math.round(5 * strong);
    for (let i = 0; i < nDot; i++) {
      const k = ((t * (0.22 + 0.12 * strong)) + i / nDot) % 1, [x, y] = P(k);
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${9 + 7 * strong}" fill="${mix('#b9a878', '#e39b00', strong)}" opacity="${pO * Math.sin(k * Math.PI)}"/>`;
    }
    out += pop(g(earShape(), { s: 1.35 }), t, cue(0) + 0.8, EX, EY);
    out += pop(text(0, 0, 'みみ', { size: 46, w: 900 }), t, cue(0) + 0.9, EX, EY + 230, { end: cue(4) + 0.5 });
    out += pop(g(brain(Math.max(strong * 0.5, hear)), { s: 1.3 }), t, cue(0) + 1.0, BX, BY);
    out += pop(text(0, 0, 'のう', { size: 46, w: 900 }), t, cue(0) + 1.1, BX, BY + 230, { end: cue(4) + 0.5 });
    // まわりの音
    const so = prog(t, cue(0) + 1.6, 0.4) * (1 - quiet);
    if (so > 0) out += g(arcs(3, 1, C.blueUi), { x: EX - 150, y: EY, s: 1 + 0.06 * Math.sin(t * 7), o: so }) + g(text(0, 0, 'まわりの おと', { size: 36, w: 900, fill: C.blueUi }), { x: 170, y: EY - 150, o: so });
    out += g(text(0, 0, 'しーん…', { size: 54, w: 900, fill: '#93a4c4' }), { x: 150, y: EY - 150, o: quiet * (1 - prog(t, cue(4) - 0.3, 0.3)) });
    // ボリューム
    const vO = prog(t, cue(2) + (cueE(2) - cue(2)) * 0.5 - 0.2, 0.5);
    if (vO > 0) {
      const lv = 0.2 + 0.3 * strong + 0.45 * vol;
      let v = `<rect x="-190" y="-70" width="380" height="140" rx="30" fill="#fff" filter="url(#shadow)"/>` + text(0, -32, 'ボリューム', { size: 34, w: 900, fill: C.muted });
      for (let i = 0; i < 8; i++) v += `<rect x="${-150 + i * 38}" y="${36 - (10 + i * 6)}" width="26" height="${10 + i * 6}" rx="5" fill="${i / 8 < lv ? '#e0a21a' : C.line}"/>`;
      out += g(v, { x: 900, y: 320, o: vO, s: lerp(0.9, 1, eo(vO)) });
      out += pop(badge('はたらきが つよまる', { fill: '#c98a00', size: 38, pad: 28 }), t, cue(2) + (cueE(2) - cue(2)) * 0.5 + 0.6, 900, 690, { end: cue(4) + 0.3 });
    }
    if (hear > 0) out += g(kiin(t, { size: 76 }), { x: BX, y: BY - 250, o: hear * (1 - prog(t, cue(4) + 0.2, 0.4) * 0.0), s: Math.max(back(hear), 0.001) });
    // まだ研究中
    const rk = prog(t, cue(4) + 0.5, 0.5);
    if (rk > 0) out += g(`<rect x="-570" y="-60" width="1140" height="120" rx="60" fill="${C.ochre}" filter="url(#shadow)"/>` + text(-490, 4, '？', { size: 84, w: 900, fill: '#fff' }) + text(40, 3, 'くわしい しくみは まだ けんきゅうちゅう', { size: 46, w: 900, fill: '#fff' }), { x: 960, y: 770, o: rk, s: Math.max(back(rk), 0.001) });
    return out;
  },
});

// 6. 耳の毛の細胞も小さな音を出す。でも、おもな理由とはいえない
SCENES.push({
  id: 'haircell',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('みみの おくの「けの さいぼう」', t, 0.4, 150, 64);
    // 左：毛の細胞
    let c = card(760, 540);
    const emit = prog(t, cue(0) + (cueE(0) - cue(0)) * 0.55, 0.5);
    for (let i = 0; i < 5; i++) {
      const x = -260 + i * 130, wig = Math.sin(t * 9 + i * 1.3) * (5 + 9 * emit);
      c += `<rect x="${x - 40}" y="-20" width="80" height="190" rx="36" fill="#bfe3d6" stroke="#7fbfa8" stroke-width="7"/><circle cx="${x}" cy="100" r="22" fill="#7fbfa8" opacity="0.7"/>`;
      [-20, 0, 20].forEach((dx, k) => { c += `<path d="M ${x + dx} -20 Q ${x + dx + wig * 0.5} ${-50 - k * 6} ${x + dx + wig} ${-80 - (k === 1 ? 22 : 8)}" fill="none" stroke="#4f9f86" stroke-width="9" stroke-linecap="round"/>`; });
      if (emit > 0) { const k = (t * 0.9 + i * 0.21) % 1; c += `<path d="M ${x - 24} ${-120 - k * 60} Q ${x} ${-140 - k * 60} ${x + 24} ${-120 - k * 60}" fill="none" stroke="${RING}" stroke-width="7" stroke-linecap="round" opacity="${emit * Math.sin(k * Math.PI)}"/>`; }
    }
    c += `<rect x="-340" y="160" width="680" height="60" rx="20" fill="#e6f3ee"/>`;
    // マイク
    const mk = eo(prog(t, cue(1) + 0.3, 0.8));
    if (mk > 0) c += g(`<rect x="-22" y="-60" width="44" height="84" rx="22" fill="${C.housing}"/><path d="M -34 0 Q -34 44 0 44 Q 34 44 34 0" fill="none" stroke="${C.housing}" stroke-width="8"/><rect x="-5" y="44" width="10" height="30" fill="${C.housing}"/>`, { x: lerp(460, 290, mk), y: -170, o: mk, r: -24 });
    out += pop(c, t, 0.5, 470, 500);
    out += pop(badge('ちいさな おとを だす ことが ある', { fill: '#4f9f86', size: 36, pad: 28 }), t, cue(0) + (cueE(0) - cue(0)) * 0.55 + 0.4, 470, 806);
    // 右：ほとんどの人は気づかない
    const A = prog(t, cue(3) - 0.2, 0.4);
    if (A > 0) {
      let a = '';
      for (let i = 0; i < 10; i++) a += pop(g(person(i === 6 ? mix('#b9c2c9', '#d9960c', prog(t, cue(3) + 2.2, 0.4)) : '#b9c2c9'), { s: 1.5 }), t, cue(3) + 0.2 + i * 0.05, 1050 + i * 72, 330, { d: 0.3 });
      a += pop(text(0, 0, 'ほとんどの ひとは きづかない', { size: 50, w: 900 }), t, cue(3) + 1.0, 1374, 470);
      const nk = prog(t, cue(4) + (cueE(4) - cue(4)) * 0.3, 0.5);
      a += g(card(660, 210) + text(-20, -44, '「キーン」の おもな りゆう', { size: 42, w: 900 }) + text(0, 40, 'とは いえない', { size: 54, w: 900, fill: WARN }) +
        g(`<path d="M -34 -34 L 34 34 M 34 -34 L -34 34" stroke="${WARN}" stroke-width="16" stroke-linecap="round"/>`, { x: 322, y: -100, s: Math.max(back(prog(t, cue(4) + (cueE(4) - cue(4)) * 0.3 + 0.5, 0.4)), 0.001) }), { x: 1374, y: 660, o: nk, s: lerp(0.9, 1, eo(nk)) });
      out += g(a, { o: A });
    }
    out += kidShow('K', t, 1650, 980, { s: 0.78, start: cue(2) - 0.8, n: 0, side: 'left', end: cue(3) + 0.3 });
    return out;
  },
});

// 7. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = bgRect() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'のうが ボリュームを あげるから', { size: 60, w: 900, anchor: 'start' }), t, 0.4, 960, 420);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 420, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(text(0, 0, '…と かんがえられて いる', { size: 46, w: 900, fill: C.muted }), t, cue(0) + (cueE(0) - cue(0)) * 0.6, 1230, 560);
      a += chipsRow([['おおくの ひとが きく', C.blueUi], ['しずかだと のうが つよく はたらく', '#c98a00'], ['まだ けんきゅうちゅう', C.ochre]], t, 960, 700, { size: 36, gap: 30, start: 2.6, step: 1.5 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const moon = `<circle r="54" fill="${NIGHT}"/><path d="M 22 -30 A 34 34 0 1 0 22 30 A 26 26 0 1 1 22 -30 Z" fill="#f6dc8a"/>`;
      const tv = `<rect x="-58" y="-42" width="116" height="78" rx="12" fill="${C.housing}"/><rect x="-46" y="-32" width="92" height="58" rx="6" fill="#8fc7ea"/><rect x="-26" y="40" width="52" height="10" rx="5" fill="${C.housing}"/>`;
      const warn = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
      const items = [
        [moon, 'よる、しずかな へやで みみを すませる', C.ink, cue(1)],
        [tv, 'テレビが ついている ときと くらべる', C.ink, cue(2) + (cueE(2) - cue(2)) * 0.4],
        [warn, 'なりやまない・いたい・きこえにくい ときは おとなに いう', C.red, cue(3)],
        [warn, 'おおきな おとを、みみの ちかくで ながく きかない', C.red, cue(4)],
      ];
      items.forEach(([ic, s, col, st], i) => { b += pop(g(ic, { s: 0.9 }) + text(100, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, st, 230, 335 + i * 140); });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.9, 1670, 300, { s: 0.6 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「しずかな ときの キーン」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
