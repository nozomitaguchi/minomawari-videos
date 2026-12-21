// みのまわり図鑑 動画「かいを みみに あてると きこえる『うみの おと』の しょうたいは？」
// 出どころ：everyday-trivia trivia/seashell-sound.md（メモ：ideas/notes/seashell-sound.md）
const SH = {
  shell: '#f7e6c8', shellD: '#d6a56c', shellL: '#fff6e2', pink: '#f3aaa0', pinkD: '#d9776f',
  sea: '#4aa3d8', seaD: '#2f7fb8', seaL: '#bfe3f5', sand: '#ead9b4', wall: '#f3ecdc', floor: '#d9c6a4',
  low: '#2f7de1', mid1: '#19a59a', mid2: '#36b24a', hi1: '#f08c2e', hi2: '#e8412c', skin: '#f6d2b8',
};
// ---------- 貝・コップ・手 ----------
// 巻き貝（口が右下を向く）。(x,y) はまん中、はば 約280。sea:true で口の中に海
function shell(x, y, s, { r = 0, sea = false, t = 0, id = 'sh', cut = false } = {}) {
  let o = `<path d="M -70 -52 L -168 -6 L -74 46 Z" fill="${SH.shell}" stroke="${SH.shellD}" stroke-width="6" stroke-linejoin="round"/><path d="M -100 -38 L -98 28 M -128 -24 L -127 14 M -150 -13 L -150 3" stroke="${SH.shellD}" stroke-width="6" stroke-linecap="round"/>`;
  o += `<path d="M -90 -6 C -92 -82 -8 -112 62 -72 C 124 -36 132 44 82 84 C 30 120 -54 104 -82 50 Z" fill="${SH.shell}" stroke="${SH.shellD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="M -56 -66 Q -20 -30 -40 70 M -10 -92 Q 30 -50 10 92 M 44 -80 Q 70 -50 62 -20" fill="none" stroke="${SH.shellD}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
  o += `<path d="M -40 -82 Q 10 -100 52 -70" fill="none" stroke="${SH.shellL}" stroke-width="9" stroke-linecap="round"/>`;
  const ap = `<ellipse cx="44" cy="26" rx="56" ry="40" transform="rotate(-24 44 26)"`;
  if (cut) o += `${ap} fill="#fff8ea" stroke="${SH.shellD}" stroke-width="5"/>`;
  else if (sea) {
    o += `<clipPath id="${id}"><ellipse cx="44" cy="26" rx="56" ry="40" transform="rotate(-24 44 26)"/></clipPath><g clip-path="url(#${id})"><rect x="-30" y="-40" width="150" height="130" fill="${SH.seaL}"/><circle cx="74" cy="-2" r="13" fill="#ffd96a"/>` +
      [0, 1, 2].map(k => `<path d="M ${-40 - ((t * 24 + k * 13) % 40)} ${22 + k * 16} q 10 -9 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 L 140 100 L -80 100 Z" fill="${[SH.sea, '#3b93cc', SH.seaD][k]}"/>`).join('') + `</g>${ap} fill="none" stroke="${SH.shellD}" stroke-width="5"/>`;
  } else o += `${ap} fill="${SH.pink}" stroke="${SH.shellD}" stroke-width="5"/><ellipse cx="34" cy="22" rx="32" ry="20" transform="rotate(-24 34 22)" fill="${SH.pinkD}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${o}</g>`;
}
// からのコップ（口が上）。(x,y) は底のまん中。w ははば、h は高さ
const cupG = (x, y, w, h, { chip = false } = {}) => `<g transform="translate(${x} ${y})"><path d="M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w * 0.4} ${-10} Q ${w * 0.4} 0 ${w * 0.32} 0 L ${-w * 0.32} 0 Q ${-w * 0.4} 0 ${-w * 0.4} ${-10} Z" fill="#eaf4fa" fill-opacity="0.75" stroke="#7fa9c0" stroke-width="7" stroke-linejoin="round"/><ellipse cx="0" cy="${-h}" rx="${w / 2}" ry="${w * 0.09}" fill="#f6fbfe" stroke="#7fa9c0" stroke-width="6"/><path d="M ${-w * 0.36} ${-h * 0.82} L ${-w * 0.3} ${-h * 0.2}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.9"/>${chip ? `<path d="M ${w * 0.2} ${-h - 10} l 16 22 l 14 -18 Z" fill="${C.paper}" stroke="#7fa9c0" stroke-width="5" stroke-linejoin="round"/>` : ''}</g>`;
// 丸めた手
const cupHand = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M 60 -90 C -40 -110 -100 -40 -84 30 C -70 96 0 110 60 86 L 60 54 C 14 70 -30 56 -40 14 C -48 -28 -10 -60 60 -52 Z" fill="${SH.skin}" stroke="#dcae90" stroke-width="6" stroke-linejoin="round"/><path d="M 60 -70 L 20 -72 M 60 68 L 24 72" stroke="#dcae90" stroke-width="5" stroke-linecap="round"/><rect x="50" y="-96" width="70" height="196" rx="24" fill="#7aa7c7"/></g>`;
// 「ザーッ」（波うつ文字）。amp は大きさ
function zaa(x, y, t, { size = 70, col = SH.seaD, amp = 1, str = 'ザーッ', edge = '#fff' } = {}) {
  let o = '';
  [...str].forEach((ch, i) => { o += `<text x="${(i - (str.length - 1) / 2) * size * 1.05}" y="${Math.sin(t * 6 + i * 1.1) * size * 0.12}" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${col}" stroke="${edge}" stroke-width="${size * 0.2}" stroke-linejoin="round" paint-order="stroke">${ch}</text>`; });
  return `<g transform="translate(${x} ${y}) scale(${amp})">${o}</g>`;
}
// 音の波（弧が広がる）。(x,y) から ang の向きへ
function arcs(x, y, ang, t, { n = 3, col = SH.seaD, r0 = 40, gap = 34, sw = 8, o = 1 } = {}) {
  let out = '';
  for (let k = 0; k < n; k++) { const ph = ((t * 1.2 + k / n) % 1), r = r0 + ph * gap * n; out += `<path d="M ${r * Math.cos(-0.6)} ${r * Math.sin(-0.6)} A ${r} ${r} 0 0 1 ${r * Math.cos(0.6)} ${r * Math.sin(0.6)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${(1 - ph) * o}"/>`; }
  return `<g transform="translate(${x} ${y}) rotate(${ang})">${out}</g>`;
}
// よこに進む音の波（サインの線）。L は波の長さ、A は高さ
function wave(x1, x2, y, L, A, t, col, { sw = 8, o = 1, sp = 160 } = {}) {
  if (x2 - x1 < 4) return '';
  let d = '';
  for (let x = x1; x <= x2; x += 6) d += `${x === x1 ? 'M' : 'L'} ${x} ${(y + Math.sin((x - t * sp) / L * Math.PI * 2) * A).toFixed(1)} `;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
}
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okMark = (r = 40) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.24}"/>`;
// 貝を耳に当てた子。(x,y) は足もと。kidShow の上に貝を重ねる
function listener(who, t, x, y, s, { start = 0, n = 0, bubble = true, side = null, what = 'shell', end = 1e9 } = {}) {
  let o = kidShow(who, t, x, y, { s, start, n, bubble, side, end, pose: 'think', act: 'nod', enter: 'pop' });
  const hy = y - KID_HEAD[who][2] * s, hx = x + KID_HEAD[who][1] * s * 1.12, k = prog(t, start + 0.5, 0.4) * clamp((end - t) / 0.3);
  if (k > 0) o += g(what === 'cup' ? `<g transform="rotate(-80)">${cupG(0, 60, 110, 130)}</g>` : shell(52, 4, 0.4, { r: 172 }), { x: hx, y: hy + 10 * s, s: s / 0.5 * Math.max(back(k), 0.001), o: k });
  return o;
}
// へやの背景
const room = (wall = SH.wall, floor = SH.floor, fy = 760) => `<rect width="1920" height="1080" fill="${wall}"/><rect x="0" y="${fy}" width="1920" height="${1080 - fy}" fill="${floor}"/><rect x="0" y="${fy - 14}" width="1920" height="14" fill="${mix(floor, '#000000', 0.12)}"/>`;
const seaWaves = (x, y, w, t, n = 3, col = '#fff') => { let o = ''; for (let k = 0; k < n; k++) o += `<path d="M ${x + ((t * 30 + k * 70) % 60)} ${y + k * 34} ${'q 30 -18 60 0 t 60 0 '.repeat(Math.floor(w / 120))}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" opacity="${0.85 - k * 0.2}"/>`; return o; };

// 1. つかみ：貝を耳に当てると「ザーッ」
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = room() + `<ellipse cx="700" cy="900" rx="520" ry="90" fill="#c9dbe6" opacity="0.7"/>`;
    out += `<rect x="1280" y="150" width="440" height="300" rx="14" fill="#cfe8f6" stroke="#b9a27c" stroke-width="16"/><path d="M 1500 150 L 1500 450 M 1280 300 L 1720 300" stroke="#b9a27c" stroke-width="10"/>` + cloud(1390, 240, 0.4);
    out += listener('S', t, 520, 840, 0.62, { start: 0.2, side: 'right' });
    const zO = prog(t, cue(0) + 1.6, 0.4);
    if (zO > 0) out += arcs(668, 612, -8, t, { o: zO }) + g(zaa(0, 0, t, { size: 76 }), { x: 930, y: 640, o: zO });
    // 貝の中に海？
    const sk = prog(t, cue(2) + 0.2, 0.5);
    if (sk > 0) {
      [0, 1, 2].forEach(k => { out += g(`<circle r="${12 + k * 9}" fill="#fff"/>`, { x: 700 + k * 130, y: 470 - k * 50, o: prog(t, cue(2) + 0.2 + k * 0.15, 0.2) * (1 - prog(t, cue(1) - 0.2, 0.1)) }); });
      out += pop(`<circle r="270" fill="#fff" filter="url(#shadow)"/>` + shell(-10, -10, 1.55, { sea: true, t, id: 'hks' }), t, cue(2) + 0.5, 1380, 520);
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 0.8, 1640, 300);
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 240);
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">かいを みみに あてると きこえる</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">「<tspan fill="${SH.seaD}">うみの おと</tspan>」の しょうたいは？</text>`, { x: 960, y: 570, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(shell(-190, 0, 1.0, {}) + arcs(-70, 20, 10, t, { n: 2 }) + zaa(170, 10, t, { size: 70 }), t, t0 + 1.8, 960, 830);
    }
    return out;
  },
});

// 2. 予想（正解は2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'なんの おとだと 思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'かいの なかに うみの おとが のこっている'], ['②', 'まわりの おとが かいで ひびいて おおきく なる'], ['③', 'じぶんの ちが ながれる おと']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-640" y="-76" width="1280" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1260, 132) +
        `<circle cx="-540" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-540, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-470, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 390 + i * 168);
    });
    out += kidShow('S', t, 1720, 900, { s: 0.72, start: 0, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7], enter: 'pop' });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1620, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 聞こえているのは、いま周りにある音
SCENES.push({
  id: 'around',
  draw(t) {
    let out = room() + topBadge();
    // まど（外を車が右へ走る。車は進む向きに頭）
    const cx = 760 + (((t * 110) % 620) + 620) % 620;
    out += `<clipPath id="arw"><rect x="750" y="210" width="420" height="250" rx="8"/></clipPath><rect x="750" y="210" width="420" height="250" rx="8" fill="#cfe8f6"/><g clip-path="url(#arw)"><rect x="750" y="400" width="420" height="60" fill="#9aa3aa"/>` +
      `<g transform="translate(${cx - 120} 400)"><path d="M -70 0 L -70 -34 L -36 -38 L -18 -66 L 40 -66 L 58 -38 L 76 -32 L 76 0 Z" fill="#e0564a"/><path d="M -10 -58 L 34 -58 L 46 -38 L -22 -38 Z" fill="#dff1fa"/><circle cx="-36" cy="0" r="15" fill="#2b2f33"/><circle cx="44" cy="0" r="15" fill="#2b2f33"/></g></g>` +
      `<rect x="750" y="210" width="420" height="250" rx="8" fill="none" stroke="#b9a27c" stroke-width="16"/>`;
    // れいぞうこ
    out += `<rect x="150" y="330" width="230" height="430" rx="16" fill="#eef1f2" stroke="#b7bfc4" stroke-width="8"/><path d="M 150 500 L 380 500" stroke="#b7bfc4" stroke-width="8"/><rect x="340" y="390" width="12" height="70" rx="6" fill="#9aa3aa"/><rect x="340" y="540" width="12" height="110" rx="6" fill="#9aa3aa"/>`;
    // 話し声（となりの へやから）
    out += `<rect x="1560" y="300" width="250" height="460" fill="#e3d6bb"/><rect x="1560" y="300" width="250" height="460" fill="none" stroke="#b9a27c" stroke-width="14"/>`;
    out += listener('B', t, 1080, 840, 0.6, { start: 0.2, bubble: false });
    const EX = 1080 + 88 * 0.6 * 1.12 + 70, EY = 840 - 282 * 0.6;
    const src = [[cue(1) + 0.2, 400, 520, 'ブーン', 300, 280], [cue(1) + 2.2, 960, 470, 'ブロロ…', 960, 150], [cue(1) + 4.0, 1560, 520, 'ぺちゃ くちゃ', 1690, 240]];
    src.forEach(([st, x, y, s, lx, ly], i) => {
      const k = prog(t, st, 0.4); if (k <= 0) return;
      out += arcs(x, y, Math.atan2(EY - y, EX - x) * 180 / Math.PI, t + i * 0.3, { col: C.ochre, o: k });
      out += `<line x1="${x}" y1="${y}" x2="${lerp(x, EX, eo(prog(t, st + 0.3, 0.8)))}" y2="${lerp(y, EY, eo(prog(t, st + 0.3, 0.8)))}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 18" stroke-dashoffset="${-t * 90}" stroke-linecap="round" opacity="${0.8 * k}"/>`;
      out += pop(badge(s, { fill: C.ochre, size: 38 }), t, st, lx, ly);
    });
    out += pop(badge('いま まわりに ある おと', { fill: C.blueUi, size: 46, pad: 40 }), t, cue(1) + 5.6, 960, 540, { end: cue(2) - 0.2 });
    // 海の音ではない
    const cO = win(t, cue(0) + 0.3, cue(1) - 0.1, 0.4);
    if (cO > 0) {
      let c = card(760, 420) + `<rect x="-300" y="-150" width="600" height="230" rx="18" fill="${SH.seaL}"/><rect x="-300" y="-40" width="600" height="120" rx="18" fill="${SH.sea}"/>` + seaWaves(-280, -20, 560, t, 2);
      c += text(0, 150, 'うみの おと？', { size: 52, w: 900 });
      c += g(cross(0, -36, 1.3), { o: prog(t, cue(0) + 2.2, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(0) + 2.2, 0.3))) });
      out += g(c, { x: 960, y: 420, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    out += chipsRow([['しんしつなら しんしつの おと', '#5b6aa8'], ['うみべなら うみべの おと', SH.seaD]], t, 960, 540, { size: 38, start: cue(2) + 0.6, step: 2.6 });
    return out;
  },
});

// 4. にぎやかなほど大きい（寝室と、嵐の海辺）
const meter = (x, y, lv) => { let o = ''; for (let k = 0; k < 6; k++) o += `<rect x="${x - 26}" y="${y - k * 34}" width="52" height="24" rx="8" fill="${k < lv ? (k > 3 ? C.red : k > 1 ? C.yellow : C.green) : '#ffffff'}" opacity="${k < lv ? 1 : 0.35}"/>`; return o; };
SCENES.push({
  id: 'noisy',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    const L = prog(t, 0.3, 0.5), R = prog(t, cue(0) + 2.6, 0.5);
    // しずかな寝室
    let a = `<clipPath id="nzl"><rect x="40" y="130" width="900" height="700" rx="36"/></clipPath><g clip-path="url(#nzl)"><rect x="40" y="130" width="900" height="700" fill="#34436b"/><rect x="40" y="690" width="900" height="140" fill="#27324f"/>`;
    a += `<rect x="600" y="210" width="230" height="200" rx="10" fill="#1d2742" stroke="#56658f" stroke-width="12"/><circle cx="740" cy="290" r="38" fill="#ffe9a3"/><circle cx="722" cy="280" r="34" fill="#1d2742"/>`;
    a += `<rect x="520" y="610" width="400" height="110" rx="24" fill="#8ea3d6"/><rect x="800" y="560" width="120" height="70" rx="26" fill="#f3f1ea"/><rect x="500" y="690" width="440" height="40" rx="10" fill="#5b6aa8"/></g>`;
    a += shell(330, 470, 0.95, {}) + g(zaa(0, 0, t, { size: 60, col: '#e6ecff', edge: '#27324f' }), { x: 330, y: 765, s: 0.8 }) + meter(130, 560, 1 + (Math.sin(t * 3) > 0.6 ? 1 : 0));
    a += g(badge('しずかな しんしつ', { fill: '#5b6aa8', size: 42 }), { x: 490, y: 200 });
    out += g(a, { o: L });
    // 嵐の海辺
    let b = `<clipPath id="nzr"><rect x="980" y="130" width="900" height="700" rx="36"/></clipPath><g clip-path="url(#nzr)"><rect x="980" y="130" width="900" height="700" fill="#8796a6"/>` + cloud(1200, 250, 1.3, '#5f6b78') + cloud(1650, 220, 1.5, '#55606c') + cloud(1420, 290, 1.0, '#6c7885');
    b += `<rect x="980" y="520" width="900" height="200" fill="#3f7fa6"/>`;
    for (let k = 0; k < 3; k++) b += `<path d="M ${900 + ((t * 80 + k * 90) % 180)} ${540 + k * 50} ${'q 45 -46 90 0 t 90 0 '.repeat(7)} L 2000 760 L 900 760 Z" fill="${['#4f93bd', '#3f7fa6', '#356f93'][k]}" stroke="#fff" stroke-width="6" stroke-opacity="0.8"/>`;
    b += `<rect x="980" y="700" width="900" height="130" fill="${SH.sand}"/>`;
    for (let k = 0; k < 26; k++) { const x = 990 + rnd(k, 3) * 900, y = 140 + (((rnd(k, 5) * 560 + t * 900) % 560) + 560) % 560; b += `<line x1="${x}" y1="${y}" x2="${x - 16}" y2="${y + 44}" stroke="#dfe9f2" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`; }
    b += `</g>`;
    b += shell(1640, 440, 0.95, {}) + g(zaa(0, 0, t, { size: 60, str: 'ザーッ！' }), { x: 1440, y: 765, s: 1.3 }) + meter(1835, 560, 5 + (Math.sin(t * 9) > 0 ? 1 : 0));
    b += g(badge('あらしの うみべ', { fill: '#3d5a70', size: 42 }), { x: 1430, y: 200 });
    out += g(b, { o: R });
    out += topBadge();
    out += pop(badge('ちいさい', { fill: '#5b6aa8', size: 44 }), t, cue(1) + 3.0, 330, 330);
    out += pop(badge('おおきい！', { fill: C.red, size: 50, pad: 40 }), t, cue(1) + 0.8, 1640, 285);
    out += kidShow('B', t, 960, 840, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'right' });
    return out;
  },
});

// 5. 共鳴：貝に合う高さの音だけ大きくなる
const ROWS = [[300, SH.low, 230], [400, SH.mid1, 150], [500, SH.mid2, 100], [600, SH.hi1, 64], [700, SH.hi2, 40]];
const FIT = [1, 3];  // 貝に合う高さ（この絵での例）
SCENES.push({
  id: 'reso',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // A どうして波の音みたい？
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) out += g(pop(shell(-120, 0, 1.6, {}), t, 0.3, 0, 0) + g(arcs(110, 30, 8, t), { o: prog(t, 0.8, 0.3) }) + g(zaa(380, 20, t, { size: 84 }), { o: prog(t, 1.0, 0.4) }) + pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(0) + 1.8, 400, -200), { x: 860, y: 500, o: aO });
    const bO = prog(t, cue(1) - 0.2, 0.4);
    if (bO <= 0) return out;
    let b = '';
    // 入ってくる音（いろいろな高さ）
    const inK = eo(prog(t, cue(1) + 0.2, 1.6)), fit = eo(prog(t, cue(3) + 0.3, 1.2)), outK = eo(prog(t, cue(3) + 0.2, 1.4));
    ROWS.forEach(([y, col, L], i) => { b += wave(90, 90 + 520 * inK, y, L, 15, t, col, { sw: 9 }); });
    b += g(text(0, 0, 'ひくい おと', { size: 40, w: 900, fill: SH.low, anchor: 'start' }), { x: 96, y: 236, o: prog(t, cue(1) + 1.6, 0.4) });
    b += g(text(0, 0, 'たかい おと', { size: 40, w: 900, fill: SH.hi2, anchor: 'start' }), { x: 96, y: 770, o: prog(t, cue(1) + 3.0, 0.4) });
    b += pop(badge('まわりの おと', { fill: C.ochre, size: 42 }), t, cue(1) + 0.4, 350, 170);
    // 貝の中（からっぽ）
    const cK = prog(t, cue(2) - 0.2, 0.5);
    if (cK > 0) {
      let c = `<path d="M 690 500 C 690 320 820 240 960 250 C 1130 262 1240 360 1240 500 C 1240 640 1130 742 960 752 C 820 760 690 680 690 500 Z" fill="#fff8ea" stroke="${SH.shellD}" stroke-width="14"/><path d="M 760 380 Q 900 300 1040 330 M 760 620 Q 900 700 1040 672" fill="none" stroke="${SH.shellD}" stroke-width="7" stroke-linecap="round" opacity="0.45"/>`;
      c += `<rect x="676" y="440" width="30" height="120" fill="#fff8ea"/><rect x="1226" y="440" width="30" height="120" fill="#fff8ea"/>`;
      // 中ではね返る音の玉
      ROWS.forEach(([y, col], i) => {
        const on = FIT.includes(i), k2 = prog(t, cue(2) + 0.6 + i * 0.25, 0.4); if (k2 <= 0) return;
        const u = t * (0.55 + i * 0.07) + i * 0.37, tri = v => Math.abs(((v % 2) + 2) % 2 - 1);
        const x = 770 + tri(u) * 390, yy = 500 + (tri(u * 1.7 + i) - 0.5) * (300 - Math.abs(x - 965) * 0.5);
        const r = on ? lerp(15, 30, fit) : lerp(15, 9, fit);
        c += `<circle cx="${x}" cy="${yy}" r="${r * 1.9}" fill="${col}" opacity="${(on ? 0.3 : 0.12) * k2}" filter="url(#soft)"/><circle cx="${x}" cy="${yy}" r="${r}" fill="${col}" opacity="${(on ? 1 : lerp(1, 0.45, fit)) * k2}"/>`;
      });
      b += g(c, { o: cK });
      b += pop(badge('かいの なか（からっぽ）', { fill: SH.shellD, size: 38 }), t, cue(2) + 0.2, 965, 800 - 610, { end: cue(4) - 0.2 });
      b += pop(badge('なかで はねかえる', { fill: C.ink, size: 36 }), t, cue(2) + 3.2, 965, 790, { end: cue(3) + 0.2 });
    }
    // 出てくる音
    if (outK > 0) {
      const x2 = lerp(1290, 1800, outK), merge = prog(t, cue(5) + 0.4, 0.6);
      ROWS.forEach(([y, col, L], i) => { const on = FIT.includes(i); b += wave(1290, x2 - merge * 330, y, L, on ? lerp(15, 44, fit) : lerp(15, 5, fit), t, col, { sw: on ? 11 : 7, o: on ? 1 : lerp(1, 0.4, fit) }); });
      b += pop(badge('あう たかさだけ おおきく', { fill: C.red, size: 40 }), t, cue(3) + 1.6, 1540, 190, { end: cue(4) - 0.2 });
    }
    b += pop(badge('きょうめい', { fill: C.blueUi, size: 60, pad: 50 }), t, cue(4) + 0.2, 965, 170);
    // 管楽器（リコーダー）
    const rec = `<g transform="rotate(-8)"><rect x="-150" y="-18" width="300" height="36" rx="16" fill="#f1e2c0" stroke="#b9a27c" stroke-width="5"/><rect x="-176" y="-22" width="50" height="44" rx="12" fill="#b9a27c"/>${[-60, -20, 20, 60, 100].map(x => `<circle cx="${x}" cy="0" r="8" fill="#6b5a3c"/>`).join('')}</g>`;
    b += pop(card(520, 190) + g(rec, { x: 0, y: -30 }) + text(0, 52, 'かんがっきに にている', { size: 38, w: 900 }), t, cue(4) + 2.6, 1560, 190, { end: cue(5) + 5.0 });
    // ひとつの「ザーッ」
    const zk = prog(t, cue(5) + 0.8, 0.5);
    if (zk > 0) b += g(card(440, 300) + zaa(0, -40, t, { size: 84 }) + `<g transform="translate(-170 40)">${seaWaves(20, 0, 250, t, 2, SH.sea)}</g>` + text(0, 108, 'なみの おと みたい', { size: 36, w: 900, fill: SH.seaD }), { x: 1670, y: 500, o: zk, s: lerp(0.9, 1, eo(zk)) });
    return out + g(b, { o: bO });
  },
});

// 6. コップや手でも聞こえる。大きい入れ物ほど低い音
SCENES.push({
  id: 'cup',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      let a = '';
      const items = [[0.3, 380, 'かい', shell(0, -20, 1.05, {})], [cue(0) + 2.6, 960, 'からの コップ', cupG(0, 110, 210, 250)], [cue(1) + 2.6, 1540, 'まるめた て', cupHand(0, -10, 1.15)]];
      items.forEach(([st, x, name, pic], i) => {
        a += pop(pic, t, st, x, 480) + pop(badge(name, { fill: [SH.shellD, C.blueUi, C.redUi][i], size: 42 }), t, st + 0.3, x, 250);
        a += g(zaa(0, 0, t + i, { size: 64 }), { x, y: 730, o: prog(t, st + 0.9, 0.4) });
      });
      a += pop(badge('なかが からっぽなら おなじ', { fill: C.ink, size: 40 }), t, cue(0) + 4.0, 960, 150);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = '';
      const k1 = eo(prog(t, cue(2) + 0.6, 1.0)), k2 = eo(prog(t, cue(2) + 1.8, 1.0));
      b += pop(cupG(0, 0, 300, 360), t, cue(2) - 0.1, 360, 760) + pop(cupG(0, 0, 150, 180), t, cue(2) + 0.3, 1000, 760);
      b += wave(560, 560 + 310 * k1, 520, 210, 30, t, SH.low, { sw: 11 }) + wave(1110, 1110 + 290 * k2, 480, 56, 22, t, SH.hi2, { sw: 9 });
      b += pop(badge('おおきい → ひくい おと', { fill: SH.low, size: 44 }), t, cue(2) + 0.8, 520, 250);
      b += pop(badge('ちいさい → たかい おと', { fill: SH.hi2, size: 44 }), t, cue(2) + 2.0, 1180, 340);
      out += g(b, { o: bO });
      out += kidShow('K', t, 1400, 840, { s: 0.55, start: cue(3) - 0.9, n: 0, side: 'right' });
    }
    return out;
  },
});

// 7. 血の音ではない／音のない部屋では何も聞こえない
SCENES.push({
  id: 'silent', night: true,
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#2f343b"/>`;
    // A 血の音？
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      let a = card(900, 460);
      a += `<path d="M -250 -70 C -250 -150 -150 -150 -150 -80 C -150 -150 -50 -150 -50 -70 C -50 10 -150 50 -150 80 C -150 50 -250 10 -250 -70 Z" fill="#e8576a"/>`;
      a += `<path d="M -40 -40 C 60 -90 120 10 220 -40 C 300 -80 330 -20 330 -20" fill="none" stroke="#e8576a" stroke-width="30" stroke-linecap="round"/><path d="M -40 -40 C 60 -90 120 10 220 -40 C 300 -80 330 -20 330 -20" fill="none" stroke="#f6a3ad" stroke-width="10" stroke-linecap="round" stroke-dasharray="20 30" stroke-dashoffset="${-t * 80}"/>`;
      a += text(0, 150, 'じぶんの ちが ながれる おと？', { size: 48, w: 900 });
      a += g(cross(40, -40, 1.5), { o: prog(t, cue(0) + 4.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(0) + 4.6, 0.3))) });
      out += g(a, { x: 960, y: 450, o: aO * prog(t, 0.3, 0.4) });
      out += pop(badge('かがくしゃが たしかめた', { fill: C.blueUi, size: 42 }), t, cue(0) + 5.4, 960, 150, { end: cue(1) - 0.5 });
    }
    // B 音のない部屋
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      let b = `<rect x="160" y="120" width="1600" height="740" rx="20" fill="#565c66"/><rect x="250" y="210" width="1420" height="560" fill="#6a717c"/>`;
      // かべの くさび（音を すいこむ でこぼこ）
      for (let k = 0; k < 20; k++) { const x = 250 + k * 71; b += `<path d="M ${x} 210 L ${x + 35.5} 290 L ${x + 71} 210 Z" fill="#474c55"/><path d="M ${x} 770 L ${x + 35.5} 690 L ${x + 71} 770 Z" fill="#474c55"/>`; }
      for (let k = 0; k < 8; k++) { const y = 210 + k * 70; b += `<path d="M 250 ${y} L 330 ${y + 35} L 250 ${y + 70} Z" fill="#40454d"/><path d="M 1670 ${y} L 1590 ${y + 35} L 1670 ${y + 70} Z" fill="#40454d"/>`; }
      out += g(b, { o: bO });
      out += g(topBadge(true), { o: bO });
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: '#ffd96a' }), t, cue(1) + 1.6, 1220, 420, { end: cue(2) - 0.2 });
      out += pop(badge('おとの ない とくべつな へや', { fill: '#1e2227', size: 44, pad: 40 }), t, cue(2) + 0.3, 960, 165);
      out += pop(badge('おとが はねかえらない', { fill: C.blueUi, size: 38 }), t, cue(2) + 1.6, 560, 400, { end: cue(4) - 0.4 });
      out += pop(badge('そとの おとも はいらない', { fill: C.blueUi, size: 38 }), t, cue(2) + 3.6, 1400, 400, { end: cue(4) - 0.4 });
      out += listener('B', t, 960, 760, 0.62, { start: cue(1) - 0.1, bubble: false });
      const sO = prog(t, cue(3) + 1.6, 0.5) * (1 - prog(t, cue(4) - 0.4, 0.3));
      out += g(`<text x="0" y="0" font-size="76" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf2" letter-spacing="0.2em">シーン…</text>`, { x: 1340, y: 500, o: sO });
      out += pop(badge('なにも きこえないだろう', { fill: C.red, size: 44 }), t, cue(3) + 3.2, 1480, 650, { end: cue(4) - 0.4 });
      // 海の音をためていない
      const cO = prog(t, cue(4) + 0.2, 0.5);
      if (cO > 0) {
        let c = card(700, 470) + shell(-10, -60, 1.25, { sea: true, t, id: 'sls' }) + text(0, 170, 'うみの おとを ためて いない', { size: 44, w: 900 });
        c += g(cross(20, -50, 1.5), { o: prog(t, cue(4) + 1.8, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 1.8, 0.3))) });
        out += g(c, { x: 1420, y: 500, o: cO, s: lerp(0.95, 1, eo(cO)) });
      }
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1320, 170) + `<circle cx="-570" cy="0" r="50" fill="${C.accent}"/>` + text(-570, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-480, 2, 'まわりの おとが かいで ひびいて おおきく なる', { size: 48, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 390, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['まわりの おとが はいる', C.ochre], ['なかで はねかえる', SH.shellD], ['あう たかさだけ おおきく', C.blueUi]], t, 960, 660, { size: 36, start: 2.6, step: 1.2 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const tv = `<rect x="-46" y="-34" width="92" height="62" rx="8" fill="#2b2f33"/><rect x="-38" y="-26" width="76" height="46" rx="4" fill="#7fc4ea"/><rect x="-20" y="28" width="40" height="8" fill="#2b2f33"/>`;
      const items = [
        [cupG(0, 40, 64, 76), 'からの コップを、しずかな へやと テレビの へやで きく', C.ink],
        [tv, 'どっちの「ザーッ」が おおきいかな？', C.ink],
        [cupG(-18, 40, 56, 70) + cupG(30, 40, 32, 40), 'おおきい コップと ちいさい コップ、どっちが ひくい？', C.ink],
        [warnIcon(0.8), 'みみに つよく おしつけない', C.red],
        [warnIcon(0.8), 'われた かい・ふちの かけた コップは つかわない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(100, 2, s, { size: 44, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 200, 330 + i * 110);
      });
      b += pop(`<g transform="scale(0.8)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1660, 830, { s: 1 });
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
    out += g(text(0, 0, 'くわしくは サイトの「かいや コップを みみに あてると きこえる『うみの おと』の しょうたいは？」へ', { size: 30, w: 700, fill: '#d9e6dc' }) + text(0, 48, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 790, o: prog(t, 2.0, 0.5) });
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
