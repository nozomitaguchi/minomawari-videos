// ---------- この動画（あたまが キーン）の道具 ----------
// 色の約束：つめたさ＝あお、いたみ＝あかい ギザギザ、さんさしんけい＝きいろ（うえ）・だいだい（まんなか）・むらさき（した）
const IC = {
  cold: '#2f86d9', coldD: '#1f4f9e', coldL: '#d3e9f8', pain: '#e8412c',
  n1: '#f0b400', n2: '#ee8a3c', n3: '#8a6fd0',
  brain: '#f7d3da', brainL: '#e59aa9', skin: '#f6d6bd', skinD: '#e6b99b', hair: '#4b3226',
  tongue: '#ee9aa5', air: '#fff6ee', mouth: '#c96a72', blood: '#e0483a', glass: '#dcecf3', syrup: '#e8546a',
};
// k 番目の行の、はじめから f（0〜1）のところの秒
const frac = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
// つめたさの しるし（ゆきの けっしょう）
const snow = (x, y, r = 24, col = IC.cold, w = 7) => `<g transform="translate(${x} ${y})">` + [0, 60, 120].map(a =>
  `<path transform="rotate(${a})" d="M 0 ${-r} V ${r} M ${-r * 0.3} ${-r * 0.74} L 0 ${-r * 0.5} L ${r * 0.3} ${-r * 0.74} M ${-r * 0.3} ${r * 0.74} L 0 ${r * 0.5} L ${r * 0.3} ${r * 0.74}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + `</g>`;
// いたみの しるし（ギザギザ）
const zap = (x, y, s = 1, rot = 0, col = IC.pain) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M -30 8 l 15 -22 l 15 22 l 15 -22 l 15 22" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
// ふるえる ギザギザ（t でゆれる）
const zapB = (x, y, s, rot, t, ph = 0, o = 1) => o <= 0 ? '' : `<g opacity="${clamp(o)}">${zap(x, y, s * (1 + 0.12 * Math.sin(t * 13 + ph)), rot + Math.sin(t * 17 + ph) * 4)}</g>`;
// かきごおり。x,y：うつわの 下の まんなか
const kakigori = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M -30 -27 Q -33 -52 -13 -58 Q 0 -69 13 -58 Q 33 -52 30 -27 Z" fill="#ffffff" stroke="#c6dbe6" stroke-width="1.4"/>
  <path d="M -22 -44 Q -10 -57 4 -59 Q 18 -57 24 -42 Q 12 -49 0 -47 Q -12 -47 -22 -44 Z" fill="${IC.syrup}" opacity="0.9"/>
  <path d="M -15 -35 l 2 2 M 2 -38 l 2 2 M 15 -33 l 2 2 M -5 -31 l 2 2" stroke="#a9c6d4" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M -29 -28 H 29 L 21 -8 H -21 Z" fill="${IC.glass}" stroke="#a9c6d4" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M -22 -24 L -17 -11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
  <path d="M -7 -8 H 7 L 11 0 H -11 Z" fill="#c5dbe6"/></g>`;
// スプーン。x,y：さき。ang：え の むき（0 で 右へ のびる）
const spoon = (x, y, ang = 0, s = 1, load = 1, flip = false) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${flip ? -s : s} ${s})">
  <path d="M 6 0 L 46 0" stroke="#aeb4b8" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="9" ry="5.5" fill="#d9dde0" stroke="#aeb4b8" stroke-width="1"/>
  ${load > 0 ? `<g opacity="${clamp(load)}"><ellipse cx="0" cy="-3.4" rx="7" ry="4.8" fill="#fff" stroke="#c6dbe6" stroke-width="0.8"/><ellipse cx="0" cy="-5.2" rx="4.4" ry="2.2" fill="${IC.syrup}" opacity="0.85"/></g>` : ''}</g>`;

// あたまの だんめん（よこ・右むき）。まんなかが (0,0)、たかさ 174 くらい。g() で大きくして使う。
//   palate：くちの てんじょうの こい あお（0〜1）、cold：ひえた ひかり（0〜1）、throat：のどの おくの あお、ice：くちの 中の こおり
const HEAD = 'M-40 80L-44 40Q-72 8 -66 -40Q-60 -92 0 -94Q48 -94 54 -52L56 -36Q68 -24 66 -17Q62 -12 54 -12Q61 -9 56 -5L50 -4L50 3Q60 4 56 10Q58 18 53 22Q48 34 34 37L16 40L16 80Z';
function headCut({ palate = 0, cold = 0, throat = 0, ice = 0, brainHot = 0, cut = 1, t = 0 } = {}) {
  let o = `<path d="${HEAD}" fill="${IC.skin}" stroke="${IC.skinD}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (cut) {
    o += `<path d="M58 -17L55 -30L-6 -32Q-20 -30 -20 -16L-20 80L0 80L0 20L4 0L4 -12L52 -12Z" fill="${IC.air}"/>`;
    o += `<path d="M50 -10L8 -10Q4 -6 4 2L50 3Z" fill="${IC.mouth}" opacity="0.42"/>`;
  }
  o += `<path d="M-58 -42Q-58 -84 -6 -86Q36 -86 44 -56Q46 -44 36 -42Q10 -40 -20 -40Q-44 -38 -58 -42Z" fill="${mix(IC.brain, '#ffb9a8', brainHot)}" stroke="${IC.brainL}" stroke-width="0.8"/>`;
  o += `<path d="M-40 -66q8 -6 16 0M-14 -74q8 -6 16 0M8 -62q8 -6 14 0M-30 -52q8 -5 16 0M14 -50q7 -5 14 0" fill="none" stroke="${IC.brainL}" stroke-width="1.6" stroke-linecap="round"/>`;
  o += `<path d="M-66 -40Q-60 -92 0 -94Q48 -94 54 -52Q40 -84 0 -88Q-46 -86 -66 -40Z" fill="${IC.hair}"/>`;
  o += `<ellipse cx="40" cy="-44" rx="2.4" ry="3" fill="${C.ink}"/><path d="M 34 -52 Q 40 -55 46 -52" fill="none" stroke="${IC.hair}" stroke-width="1.4" stroke-linecap="round"/>`;
  if (cut) {
    o += `<path d="M48 3Q30 -5 12 -4Q2 0 2 20Q2 50 6 80L16 80L16 40Q32 36 42 24Q50 14 48 3Z" fill="${IC.tongue}" stroke="#d97f8c" stroke-width="0.8"/>`;
    if (cold > 0) o += `<path d="M50 -11H6" stroke="#7cc4ff" stroke-width="${11 + Math.sin(t * 6) * 1.5}" stroke-linecap="round" opacity="${0.55 * cold}"/>`;
    o += `<path d="M50 -11H6" stroke="${mix('#e7a3a0', IC.coldD, Math.max(palate, cold))}" stroke-width="4.4" stroke-linecap="round"/>`;
    o += `<rect x="46.6" y="-9.4" width="3" height="5.2" rx="1" fill="#fff" stroke="#d8d2c6" stroke-width="0.4"/>`;
    if (throat > 0) o += `<path d="M-19 -14V30" stroke="#7cc4ff" stroke-width="10" stroke-linecap="round" opacity="${0.5 * throat}"/><path d="M-19 -14V30" stroke="${IC.coldD}" stroke-width="4.4" stroke-linecap="round" opacity="${throat}"/>`;
    if (ice > 0) o += `<g opacity="${clamp(ice)}"><rect x="24" y="-9.2" width="14" height="9" rx="2.6" fill="#fff" stroke="${IC.cold}" stroke-width="1"/><path d="M 27 -6.5 h 8" stroke="${IC.syrup}" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/></g>`;
    o += `<path d="M-20 -16V80" stroke="${IC.skinD}" stroke-width="1" fill="none"/>`;
  }
  return o;
}
// まえむきの かお（r：はんけい）。mood：'ok' | 'ouch'
function frontFace(r, { mood = 'ok', t = 0 } = {}) {
  const k = v => (v * r).toFixed(1);
  let o = `<circle cx="${k(-0.98)}" cy="${k(0.08)}" r="${k(0.17)}" fill="${IC.skin}"/><circle cx="${k(0.98)}" cy="${k(0.08)}" r="${k(0.17)}" fill="${IC.skin}"/>`;
  o += `<circle r="${r}" fill="${IC.skin}"/>`;
  o += `<path d="M ${k(-1.02)} ${k(-0.02)} Q ${k(-1.12)} ${k(-1.1)} 0 ${k(-1.08)} Q ${k(1.12)} ${k(-1.1)} ${k(1.02)} ${k(-0.02)} Q ${k(0.92)} ${k(-0.5)} ${k(0.55)} ${k(-0.64)} Q 0 ${k(-0.74)} ${k(-0.55)} ${k(-0.64)} Q ${k(-0.92)} ${k(-0.5)} ${k(-1.02)} ${k(-0.02)} Z" fill="${IC.hair}"/>`;
  o += `<circle cx="${k(-0.56)}" cy="${k(0.34)}" r="${k(0.13)}" fill="#f2a99a" opacity="0.7"/><circle cx="${k(0.56)}" cy="${k(0.34)}" r="${k(0.13)}" fill="#f2a99a" opacity="0.7"/>`;
  const lw = Math.max(5, r * 0.045);
  if (mood === 'ouch') {
    [-1, 1].forEach(sd => {
      const x = sd * 0.36 * r, y = 0.06 * r, a = 0.1 * r;
      o += `<path d="M ${x - sd * a} ${y - a * 0.8} L ${x + sd * a * 0.7} ${y} L ${x - sd * a} ${y + a * 0.8}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += `<path d="M ${x - sd * a * 1.3} ${y - a * 2.3} L ${x + sd * a * 1.1} ${y - a * 1.6}" stroke="${IC.hair}" stroke-width="${lw}" stroke-linecap="round"/>`;
    });
    o += `<ellipse cx="0" cy="${k(0.52)}" rx="${k(0.15)}" ry="${(0.1 * r + Math.sin(t * 9) * r * 0.012).toFixed(1)}" fill="#8e3b33"/>`;
  } else {
    [-1, 1].forEach(sd => { o += `<ellipse cx="${k(sd * 0.36)}" cy="${k(0.06)}" rx="${k(0.075)}" ry="${k(0.1)}" fill="${C.ink}"/><circle cx="${(sd * 0.36 * r + r * 0.025).toFixed(1)}" cy="${k(0.025)}" r="${k(0.028)}" fill="#fff"/>`; });
    o += `<path d="M ${k(-0.16)} ${k(0.48)} Q 0 ${k(0.6)} ${k(0.16)} ${k(0.48)}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linecap="round"/>`;
  }
  return o;
}
// ひとの かたち（あたま＋からだ）。足もとが (0,0)、h：せの たかさ
const person = (h, fill, headK = 0.19) => { const r = h * headK; return `<path d="M ${-h * 0.2} 0 V ${-h + r * 2 + h * 0.14} Q ${-h * 0.2} ${-h + r * 2 + h * 0.03} ${-h * 0.09} ${-h + r * 2 + h * 0.03} H ${h * 0.09} Q ${h * 0.2} ${-h + r * 2 + h * 0.03} ${h * 0.2} ${-h + r * 2 + h * 0.14} V 0 Z" fill="${fill}"/><circle cx="0" cy="${-h + r}" r="${r}" fill="${fill}"/>`; };
// ストップウォッチ（sec びょうぶん ぬる）
const stopwatch = (sec, col) => {
  const a = sec / 60 * Math.PI * 2, r = 34, x = Math.sin(a) * r, y = -Math.cos(a) * r;
  return `<rect x="-7" y="-56" width="14" height="14" rx="3" fill="${C.ink}"/><circle r="44" fill="#fff" stroke="${C.ink}" stroke-width="7"/>
    <path d="M 0 0 L 0 ${-r} A ${r} ${r} 0 ${sec > 30 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z" fill="${col}"/><circle r="5" fill="${C.ink}"/>`;
};
// てんの ならび（ひとの かず）。n：ぜんぶ、red：あかく なる じゅんばん（番号の ならび）、k：いま あかい かず
function dotGrid(n, order, k, { cols = 15, gap = 46, r = 16 } = {}) {
  let o = ''; const w = (cols - 1) * gap, rows = Math.ceil(n / cols), h = (rows - 1) * gap;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i % cols) * gap, y = -h / 2 + Math.floor(i / cols) * gap;
    const j = order.indexOf(i), on = j >= 0 ? clamp(k - j) : 0;
    o += `<circle cx="${x}" cy="${y}" r="${r * (1 + 0.25 * Math.sin(on * Math.PI))}" fill="${mix('#cfcabd', IC.pain, on)}"/>`;
  }
  return o;
}
const pickOrder = (n, m, seed) => { const a = Array.from({ length: n }, (_, i) => i).sort((p, q) => rnd(p, seed) - rnd(q, seed)); return a.slice(0, m); };
const FAST_RED = pickOrder(73, 20, 21), SLOW_RED = pickOrder(72, 9, 37);
// しるしと ことばを つなぐ せん
const lead = (x1, y1, x2, y2, o = 1, col = C.ink) => o <= 0 ? '' : `<g opacity="${clamp(o)}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="9" fill="${col}"/></g>`;

// 1. つかみ：かきごおりを いそいで たべると、あたまが キーン
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<linearGradient id="hksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec3f0"/><stop offset="1" stop-color="#e3f3fb"/></linearGradient><rect width="1920" height="1080" fill="url(#hksky)"/>`;
    out += sunDisc(1700, 150, 70, 0) + cloud(420 + t * 8, 190, 0.9) + cloud(1180 + t * 5, 260, 0.6, '#fff', 0.85);
    // 「氷」の はた
    out += `<g transform="translate(150 150) rotate(${Math.sin(t * 1.6) * 2})"><rect x="-6" y="-70" width="12" height="20" fill="#8a6a4a"/><rect x="-80" y="-50" width="160" height="230" rx="8" fill="#fff" stroke="#d9e6ee" stroke-width="4"/>
      <path d="M -80 130 q 20 -22 40 0 t 40 0 t 40 0 t 40 0 V 172 Q 80 180 72 180 H -72 Q -80 180 -80 172 Z" fill="${IC.cold}"/>
      <text x="0" y="48" font-size="130" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${C.red}">氷</text></g>`;
    out += `<rect x="0" y="760" width="1920" height="320" fill="#a8d59a"/>`;
    // 子どもたち（おとうとは よこで 見ている）
    const kn = t > cue(1) - 0.1;
    out += kidShow('B', t, 215, 842, { s: 0.6, start: 0.2, n: 1, bubble: false, eyes: kn ? 'wide' : null, look: [6, -2] });
    out += kidShow('S', t, 520, 985, { s: 0.85, start: 0.0, n: 0, eyes: kn ? 'closed' : null, pose: kn ? 'think' : null, mouth: kn && !talking('S') ? 'o' : null });
    // つくえと かきごおり
    out += `<rect x="330" y="800" width="1010" height="300" rx="26" fill="#e9c896"/><rect x="330" y="800" width="1010" height="26" rx="13" fill="#f6dfb8"/>`;
    out += kakigori(800, 800, 3.6);
    // スプーン：いそいで 3かい はこぶ
    const eatEnd = cue(1) - 0.3;
    if (t > 0.9 && t < eatEnd) {
      const ph = ((t - 0.9) / 1.15) % 1, go = ph < 0.5 ? eio(ph / 0.5) : 1 - eio((ph - 0.5) / 0.5);
      const sx = lerp(760, 575, go), sy = lerp(606, 700, go) - Math.sin(go * Math.PI) * 60;
      out += spoon(sx, sy, lerp(-30, 8, go), 3.4, ph < 0.5 ? 1 : 0);
      out += g(text(0, 0, 'いそいで', { size: 46, w: 900, fill: C.redUi }) + `<path d="M -150 -8 h 34 M -170 14 h 46 M 116 -8 h 34 M 124 14 h 46" stroke="${C.redUi}" stroke-width="7" stroke-linecap="round"/>`, { x: 800, y: 500 + Math.sin(t * 12) * 4, o: win(t, 1.2, eatEnd, 0.3) });
    } else if (t >= eatEnd) out += spoon(880, 792, -12, 3.4, 0);
    // キーン：あたまの まわりの ギザギザ
    const zo = prog(t, cue(1) - 0.1, 0.25) * (1 - prog(t, cue(2) + 1.2, 0.6));
    if (zo > 0) {
      const hx = 520, hy = 985 - 360 * 0.85;
      [[-128, -80, -40], [0, -150, 0], [128, -80, 40]].forEach(([dx, dy, r], i) => { out += zapB(hx + dx, hy + dy, 1.1, r, t, i * 2, zo); });
    }
    // つめたいのは くち、いたいのは おでこ・こめかみ
    const cO = win(t, cue(2) - 0.1, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const R = 150;
      let c = card(720, 640);
      c += g(frontFace(R, { mood: 'ouch', t }), { y: -10 });
      const k1 = prog(t, cue(2) + 0.3, 0.4), k2 = prog(t, frac(2, 0.52), 0.4);
      c += g(snow(-52, 68, 20) + snow(52, 68, 20) + snow(0, 118, 16), { o: k1 });
      c += g(text(0, 236, 'つめたいのは くち', { size: 46, w: 900, fill: IC.cold }), { o: k1 });
      c += zapB(0, -64, 0.95, 0, t, 0, k2) + zapB(-138, -40, 0.8, -70, t, 2, k2) + zapB(138, -40, 0.8, 70, t, 4, k2);
      c += g(text(0, -250, 'いたいのは おでこ・こめかみ', { size: 44, w: 900, fill: IC.pain }), { o: k2 });
      out += g(c, { x: 1480, y: 440 - (1 - eo(prog(t, cue(2) - 0.1, 0.5))) * 40, o: cO });
      out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), t, cue(3) + 1.0, 1010, 380);
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 270);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${IC.cold}">かき氷</tspan>を 食べると、</text>`, { x: 960, y: 450, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして 頭が <tspan fill="${IC.pain}">キーン</tspan>と するの？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(kakigori(-150, 78, 2.6) + snow(20, 0, 34, IC.cold, 9) + zap(180, 0, 1.3), t, t0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想（正解は2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'あたまの なかまで こおるから'], ['②', 'のうが いたい ばしょを まちがえるから'], ['③', 'はが つめたく なりすぎるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 50, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('B', t, 1710, 840, { s: 0.62, start: 0.1, n: 0, bubble: false, pose: 'think', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. くちの てんじょうと のどの おくが きゅうに ひえる ／ すぐ はじまって すぐ きえる
SCENES.push({
  id: 'where',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 640, HY = 500, HS = 4.0, P = (x, y) => [HX + x * HS, HY + y * HS];
    // A あたまの だんめん
    const aO = Math.min(prog(t, 0.2, 0.4), 1 - prog(t, cue(3) - 0.6, 0.5));
    if (aO > 0) {
      const pal = prog(t, cue(0) + 1.4, 0.5), in1 = eo(prog(t, cue(1) + 0.2, 0.8)), out1 = eo(prog(t, cue(1) + 1.6, 0.7));
      const cold = prog(t, cue(1) + 0.9, 0.8), thr = prog(t, frac(1, 0.3), 0.6);
      let a = g(headCut({ palate: pal, cold, throat: thr, ice: prog(t, cue(1) + 0.9, 0.15), t }), { x: HX, y: HY, s: HS });
      // スプーンが こおりを はこぶ → ぬく
      const [mx, my] = P(31, -3);
      if (in1 > 0 && out1 < 1) a += spoon(mx + (1 - in1) * 420 + out1 * 460, my - (1 - in1) * 40, 2, HS * 0.95, in1 < 1 ? 1 : 0);
      // なまえ
      const [px, py] = P(34, -11);
      a += lead(px, py - 4, 1110, 322, pal) + pop(badge('くちの てんじょう', { fill: IC.coldD, size: 46 }), t, cue(0) + 1.4, 1310, 300);
      const [tx, ty] = P(-19, 12);
      a += lead(tx, ty, 330, 660, thr) + pop(badge('のどの おく', { fill: IC.coldD, size: 44 }), t, frac(1, 0.3), 210, 700);
      // ひえる しるし
      [[16, -22, 26, 0], [44, -24, 20, 0.25], [28, 8, 18, 0.5]].forEach(([x, y, r, d]) => { const [sx, sy] = P(x, y); a += pop(snow(0, 0, r, IC.cold, 6), t, cue(1) + 1.1 + d, sx, sy); });
      const [s2x, s2y] = P(-32, 4); a += pop(snow(0, 0, 20, IC.cold, 6), t, frac(1, 0.3) + 0.2, s2x, s2y);
      a += pop(badge('きゅうに ひえる', { fill: IC.cold, size: 48, pad: 40 }), t, frac(1, 0.5), 1340, 402);
      // キーン
      const kO = prog(t, frac(1, 0.78), 0.25);
      const [fx, fy] = P(70, -62);
      a += zapB(fx + 10, fy - 30, 1.2, -35, t, 0, kO) + zapB(fx + 40, fy + 40, 1.0, 10, t, 2, kO);
      a += pop(text(0, 0, 'キーン！', { size: 76, w: 900, fill: IC.pain }), t, frac(1, 0.78), 1130, 170);
      out += g(a, { o: aO });
      out += kidShow('K', t, 1560, 835, { s: 0.85, start: cue(1) + 2.0, n: 0, end: cue(3) - 0.5 });
    }
    // B じかんの せん
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const X0 = 300, PX = 33, Y = 480, X = s => X0 + s * PX;
      let b = pop(badge('すぐ はじまって、すぐ きえる', { fill: C.accent, size: 54, pad: 46 }), t, cue(3), 960, 210);
      const ax = prog(t, cue(3) + 0.8, 0.6);
      const fl = win(t, frac(3, 0.3), frac(3, 0.8), 0.25);
      if (fl > 0) b += g(text(0, 0, 'キーン！', { size: 110, w: 900, fill: IC.pain }) + zapB(-330, 0, 1.6, -10, t, 0, 1) + zapB(330, 0, 1.6, 10, t, 2, 1), { x: 960, y: 700, o: fl, s: lerp(0.8, 1, eo(prog(t, frac(3, 0.3), 0.3))) });
      b += g(`<line x1="${X0}" y1="${Y}" x2="${X(40) + 30}" y2="${Y}" stroke="${C.muted}" stroke-width="8" stroke-linecap="round"/>` +
        [0, 10, 20, 30, 40].map(s => `<line x1="${X(s)}" y1="${Y - 16}" x2="${X(s)}" y2="${Y + 16}" stroke="${C.muted}" stroke-width="6" stroke-linecap="round"/>` + text(X(s), Y + 58, s, { size: 42, w: 700, fill: C.muted })).join('') +
        text(X(40) + 110, Y + 58, 'びょう', { size: 36, w: 700, fill: C.muted }), { o: ax });
      // のみはじめ
      b += pop(`<path d="M -34 -52 L 34 -52 L 26 30 Q 25 40 15 40 L -15 40 Q -25 40 -26 30 Z" fill="#eaf4fa" stroke="#8fb3c6" stroke-width="6" stroke-linejoin="round"/><path d="M -29 -24 L 29 -24 L 25 30 Q 24 36 16 36 L -16 36 Q -24 36 -25 30 Z" fill="#bfe0f5"/><rect x="-18" y="-22" width="20" height="18" rx="4" fill="#fff" stroke="${IC.cold}" stroke-width="3"/><rect x="2" y="-10" width="18" height="16" rx="4" fill="#fff" stroke="${IC.cold}" stroke-width="3"/>` +
        text(0, -92, 'のみはじめ', { size: 40, w: 900, fill: IC.cold }), t, cue(4) + 0.2, X(0), Y - 90);
      // すすむ はり
      const run = prog(t, cue(4) + 0.6, Math.max(1, cueE(4) - cue(4) - 1.2)), sec = run * 34;
      if (run > 0) {
        const s0 = Math.min(sec, 15), s1 = clamp(sec, 15, 25);
        b += `<rect x="${X(0)}" y="${Y - 13}" width="${(X(s0) - X(0)).toFixed(1)}" height="26" rx="13" fill="${IC.coldL}"/>`;
        if (sec > 15) b += `<rect x="${X(15)}" y="${Y - 30}" width="${Math.max(0, X(s1) - X(15)).toFixed(1)}" height="60" rx="16" fill="${IC.pain}"/>`;
        if (sec > 15 && sec < 25) b += zapB(X(20) + 200, Y - 112, 1.3, 0, t, 0, 1) + g(text(0, 0, 'キーン！', { size: 60, w: 900, fill: IC.pain }), { x: X(20), y: Y - 108 });
        if (run < 1) b += `<line x1="${X(sec)}" y1="${Y - 60}" x2="${X(sec)}" y2="${Y + 30}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="${X(sec)}" cy="${Y - 66}" r="12" fill="${C.ink}"/>`;
      }
      // せつめい
      const br = (xa, xb, col) => `<path d="M ${xa + 6} ${Y + 104} v 18 H ${xb - 6} v -18" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += g(br(X(0), X(15), IC.cold) + text((X(0) + X(15)) / 2, Y + 172, '15びょう くらいで', { size: 40, w: 900, fill: IC.coldD }) + text((X(0) + X(15)) / 2, Y + 224, 'いたく なる', { size: 40, w: 900, fill: IC.coldD }), { o: prog(t, frac(4, 0.42), 0.4) });
      b += g(br(X(15), X(25), IC.pain) + text(X(20) + 40, Y + 172, '10びょう くらいで', { size: 40, w: 900, fill: IC.pain }) + text(X(20) + 40, Y + 224, 'きえる', { size: 40, w: 900, fill: IC.pain }), { o: prog(t, frac(4, 0.72), 0.4) });
      b += g(text(0, 0, 'こおりみずを いそいで のむ じっけん（77にんの まんなかの あたい）', { size: 32, w: 700, fill: C.muted }), { x: 960, y: 296, o: prog(t, cue(4) + 0.4, 0.4) });
      b += pop(badge('ながくても 10ぷん いないに きえる', { fill: C.ochre, size: 46, pad: 40 }), t, cue(5) + 0.2, 960, 796);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. かおの かんじを つたえる「さんさしんけい」の 3ぼんの えだ
SCENES.push({
  id: 'nerve',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const FX = 560, FY = 460, R = 235;
    const q = 1 - prog(t, cue(1) - 0.3, 0.4);  // はじめの「？」のあいだ
    out += g(frontFace(R, { mood: q > 0.5 ? 'ouch' : 'ok', t }), { x: FX, y: FY, o: prog(t, 0.2, 0.4) });
    if (q > 0) {
      const k1 = prog(t, cue(0) + 0.5, 0.3) * q, k2 = prog(t, frac(0, 0.55), 0.3) * q;
      out += g(snow(FX - 86, FY + 122, 26) + snow(FX + 86, FY + 122, 26) + snow(FX, FY + 196, 20), { o: k1 }) + g(badge('ひえたのは くち', { fill: IC.cold, size: 44 }), { x: FX + 520, y: FY + 130, o: k1 });
      out += lead(FX + 120, FY + 130, FX + 330, FY + 130, k1, IC.cold);
      out += zapB(FX, FY - 96, 1.5, 0, t, 0, k2) + g(badge('いたいのは おでこ', { fill: IC.pain, size: 44 }), { x: FX + 520, y: FY - 96, o: k2 }) + lead(FX + 70, FY - 96, FX + 320, FY - 96, k2, IC.pain);
      out += pop(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre }), t, frac(0, 0.62), 1450, 470, { end: cue(1) - 0.2 });
    }
    // しんけい
    const TX = FX - 0.74 * R, TY = FY + 0.06 * R;
    const k = (x, y) => `${(FX + x * R).toFixed(1)} ${(FY + y * R).toFixed(1)}`;
    const BR = [
      [IC.n1, `M ${k(-0.74, 0.06)} Q ${k(-0.72, -0.34)} ${k(-0.3, -0.42)} Q ${k(0.02, -0.5)} ${k(0.4, -0.38)}`, 'うえの えだ', 'おでこ'],
      [IC.n2, `M ${k(-0.74, 0.06)} Q ${k(-0.42, 0.12)} ${k(-0.12, 0.24)} Q ${k(0.1, 0.32)} ${k(0.3, 0.3)}`, 'まんなかの えだ', 'ほお・うわあご'],
      [IC.n3, `M ${k(-0.74, 0.06)} Q ${k(-0.62, 0.6)} ${k(-0.24, 0.76)} Q ${k(0, 0.84)} ${k(0.24, 0.78)}`, 'したの えだ', 'したあご'],
    ];
    const tr = prog(t, cue(1) + 0.4, 0.4);
    BR.forEach(([col, d, a, b], i) => {
      const gk = eo(prog(t, cue(2) + 0.3 + i * 0.5, 0.9));
      if (gk > 0) out += `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-dasharray="${gk} 1" opacity="0.85"/><path d="${d}" pathLength="1" fill="none" stroke="${col}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${gk} 1"/>`;
      // 右の ならび
      const st = frac(3, [0.02, 0.3, 0.7][i]), on = prog(t, st, 0.35), y = 330 + i * 130;
      const lO = prog(t, cue(2) + 0.6 + i * 0.5, 0.4) * (1 - prog(t, cue(4) - 0.4, 0.4));
      if (lO > 0) {
        out += g(`<rect x="0" y="-9" width="70" height="18" rx="9" fill="${col}"/>` + text(96, 2, a, { size: 44, w: 900, anchor: 'start' }) +
          g(`<path d="M 0 0 h 50 m -18 -16 l 18 16 l -18 16" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(84, 2, b, { size: 48, w: 900, anchor: 'start', fill: mix(col, '#000', 0.25) }), { x: 450, o: on, s: lerp(0.9, 1, eo(on)) }), { x: 930, y, o: lO });
      }
    });
    if (tr > 0) out += g(`<circle r="34" fill="#fff" opacity="0.85"/><circle r="22" fill="${IC.n1}" stroke="${C.ink}" stroke-width="5"/>`, { x: TX, y: TY, s: Math.max(back(tr), 0.001) });
    out += pop(badge('さんさしんけい', { fill: C.ochre, size: 58, pad: 46 }), t, frac(1, 0.5), 1380, 180, { end: cue(4) - 0.3 });
    out += g(text(0, 0, 'かおの かんじを のうに つたえる', { size: 38, w: 700, fill: C.muted }), { x: 1380, y: 258, o: win(t, frac(1, 0.5) + 0.4, cue(2) + 0.3, 0.3) });
    // おなじ なかま
    const eO = prog(t, cue(4) - 0.1, 0.4);
    if (eO > 0) {
      // くちの てんじょうの しるし（くちの おく）
      const m1 = prog(t, cue(4) + 0.3, 0.4), m2 = prog(t, frac(4, 0.22), 0.4), m3 = prog(t, frac(4, 0.4), 0.5);
      out += g(`<circle cx="${FX}" cy="${FY + 0.5 * R}" r="${46 + Math.sin(t * 5) * 4}" fill="none" stroke="${IC.coldD}" stroke-width="9"/>`, { o: m1 }) + lead(FX + 50, FY + 0.5 * R + 10, 1060, 640, m1, IC.coldD);
      out += pop(badge('くちの てんじょう', { fill: IC.coldD, size: 48 }), t, cue(4) + 0.3, 1300, 640);
      out += g(`<circle cx="${FX}" cy="${FY - 0.4 * R}" r="${56 + Math.sin(t * 5 + 1) * 4}" fill="none" stroke="${IC.pain}" stroke-width="9"/>`, { o: m2 }) + lead(FX + 60, FY - 0.4 * R - 6, 1195, 302, m2, IC.pain);
      out += pop(badge('おでこ', { fill: IC.pain, size: 48 }), t, frac(4, 0.22), 1300, 300);
      out += g(`<path d="M 1300 350 V 590 M 1276 380 L 1300 350 L 1324 380 M 1276 560 L 1300 590 L 1324 560" fill="none" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: m3 });
      out += pop(badge('おなじ さんさしんけいの なかま', { fill: C.ochre, size: 42, pad: 34 }), t, frac(4, 0.4), 1480, 470);
    }
    return out;
  },
});

// 5. のうが ばしょを まちがえる
SCENES.push({
  id: 'referred',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 960, HY = 505, HS = 4.0, P = (x, y) => [HX + x * HS, HY + y * HS];
    const in1 = eo(prog(t, cue(0) + 0.2, 0.7)), out1 = eo(prog(t, cue(0) + 1.4, 0.6)), cold = prog(t, cue(0) + 0.8, 0.7);
    const hot = prog(t, cue(1) + 0.2, 0.5) * (0.6 + 0.4 * Math.sin(t * 6) ** 2);
    out += g(headCut({ palate: 1, cold, ice: prog(t, cue(0) + 0.8, 0.15), brainHot: hot, t }), { x: HX, y: HY, s: HS, o: prog(t, 0.2, 0.4) });
    const [mx, my] = P(31, -3);
    if (in1 > 0 && out1 < 1) out += spoon(mx + (1 - in1) * 420 + out1 * 460, my - (1 - in1) * 40, 2, HS * 0.95, in1 < 1 ? 1 : 0);
    const snows = [[14, -1, 20, 0], [43, -24, 18, 0.25]].map(([x, y, r, d]) => { const [sx, sy] = P(x, y); return pop(snow(0, 0, r, IC.cold, 6), t, cue(0) + 1.0 + d, sx, sy); }).join('');
    out += pop(badge('きゅうに ひえた！', { fill: IC.cold, size: 44 }), t, cue(0) + 1.2, 1500, 600, { end: cue(1) + 1.6 });
    // あいずが しんけいを とおって のうへ
    const sp = cue(0) + 2.6 < frac(0, 0.35) ? frac(0, 0.35) : cue(0) + 2.6;
    const gk = eo(prog(t, sp, 2.2));
    const pt = (x, y) => P(x, y).map(v => v.toFixed(1)).join(' ');
    const d = `M ${pt(28, -13)} Q ${pt(12, -24)} ${pt(-4, -24)} Q ${pt(-24, -26)} ${pt(-24, -44)} Q ${pt(-22, -60)} ${pt(-6, -62)}`;
    if (gk > 0) {
      out += `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-dasharray="${gk} 1" opacity="0.9"/>`;
      out += `<path d="${d}" pathLength="1" fill="none" stroke="${IC.n1}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${gk} 1"/>`;
      // はしる あいず
      for (let i = 0; i < 3; i++) {
        const f = ((t - sp) * 0.55 + i / 3) % 1;
        if (f < gk) out += `<path d="${d}" pathLength="1" fill="none" stroke="${IC.pain}" stroke-width="22" stroke-linecap="round" stroke-dasharray="0.001 1" stroke-dashoffset="${-f}"/>`;
      }
      const [lx, ly] = P(-24, -34);
      out += lead(lx, ly, 560, 560, prog(t, sp + 0.6, 0.3), '#a67c00') + pop(badge('さんさしんけい', { fill: '#b58900', size: 46 }), t, sp + 0.6, 390, 600);
      out += pop(badge('いたみの あいず', { fill: IC.pain, size: 40 }), t, sp + 1.2, 390, 700, { end: cue(1) + 0.4 });
    }
    out += snows;
    // のうの かんちがい
    const [bx, by] = P(-8, -64);
    const bk = prog(t, frac(1, 0.12), 0.4);
    if (bk > 0) {
      const w = 590, h = 150, cx = 372, cy = 270;
      out += g(`<g filter="url(#shadow)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="60" fill="#fff"/><path d="M ${w / 2 - 6} -22 L ${bx - 130 - cx} ${by - cy} L ${w / 2 - 6} 22 Z" fill="#fff"/></g>` +
        text(0, -34, 'のう', { size: 34, w: 900, fill: mix(IC.brainL, '#000', 0.3) }) + text(0, 24, '「おでこが いたい！」', { size: 50, w: 900, fill: IC.pain }), { x: cx, y: cy, s: Math.max(back(bk), 0.001), o: bk });
    }
    const zk = prog(t, frac(1, 0.3), 0.25);
    const [fx, fy] = P(58, -62);
    out += zapB(fx + 56, fy - 46, 1.25, -35, t, 0, zk) + zapB(fx + 118, fy - 104, 1.0, -15, t, 2, zk) + zapB(fx + 6, fy - 110, 1.0, -62, t, 4, zk);
    out += pop(badge('ばしょを まちがえる', { fill: C.accent, size: 54, pad: 44 }), t, frac(1, 0.5), 1600, 300);
    out += g(text(0, 0, '…と かんがえられて いる', { size: 40, w: 900, fill: C.muted }), { x: 1600, y: 384, o: prog(t, frac(1, 0.76), 0.4) });
    out += kidShow('B', t, 1700, 835, { s: 0.6, start: cueE(1) - 0.6, n: 0 });
    return out;
  },
});

// 6. あたまの なかの けっかんも ひろがる ／ まだ ぜんぶは わかって いない
SCENES.push({
  id: 'blood',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 640, HY = 505, HS = 4.0, P = (x, y) => [HX + x * HS, HY + y * HS];
    out += g(headCut({ cut: 0, t }), { x: HX, y: HY, s: HS, o: prog(t, 0.2, 0.4) });
    const pt = (x, y) => P(x, y).map(v => v.toFixed(1)).join(' ');
    const d = `M ${pt(-10, 78)} Q ${pt(-12, 20)} ${pt(-6, -20)} Q ${pt(-2, -52)} ${pt(14, -62)} Q ${pt(26, -68)} ${pt(34, -58)}`;
    const wide = eio(prog(t, frac(0, 0.3), 1.2)), pulse = wide * (0.5 + 0.5 * Math.sin(t * 7));
    const vo = prog(t, cue(0) + 0.2, 0.5), w = lerp(14, 32, wide) + pulse * 3;
    out += `<path d="${d}" fill="none" stroke="#b5332a" stroke-width="${w + 8}" stroke-linecap="round" opacity="${vo}"/><path d="${d}" fill="none" stroke="${IC.blood}" stroke-width="${w}" stroke-linecap="round" opacity="${vo}"/>`;
    // ながれる ち
    const n = Math.round(lerp(4, 10, wide));
    for (let i = 0; i < n; i++) {
      const f = ((t * lerp(0.22, 0.42, wide) + i / n) % 1);
      out += `<path d="${d}" pathLength="1" fill="none" stroke="#ffd9d2" stroke-width="${lerp(7, 12, wide)}" stroke-linecap="round" stroke-dasharray="0.001 1" stroke-dashoffset="${-f}" opacity="${vo * 0.95}"/>`;
    }
    const [vx, vy] = P(-8, 0);
    out += lead(vx, vy, 1030, 420, prog(t, cue(0) + 0.8, 0.3), IC.blood) + pop(badge('けっかん', { fill: IC.blood, size: 50 }), t, cue(0) + 0.8, 1160, 420);
    out += pop(badge('キーンの とき、ひろがった', { fill: C.redUi, size: 50, pad: 40 }), t, frac(0, 0.4), 1370, 250, { end: cue(1) - 0.2 });
    out += g(text(0, 0, 'おとな 13にんの じっけん', { size: 36, w: 700, fill: C.muted }), { x: 1370, y: 330, o: win(t, frac(0, 0.62), cue(1) - 0.2, 0.3) });
    const [fx, fy] = P(60, -66);
    out += zapB(fx + 50, fy - 40, 1.2, -35, t, 0, win(t, frac(0, 0.3), cue(1) + 0.2, 0.3));
    // まだ わかって いない
    out += pop(text(0, 0, '？', { size: 230, w: 900, fill: C.ochre }), t, cue(1) + 0.6, 1400, 250);
    out += pop(badge('くわしい しくみは', { fill: C.ochre, size: 48, pad: 40 }), t, cue(1) + 1.0, 1400, 590);
    out += pop(badge('まだ ぜんぶは わかって いない', { fill: C.ochre, size: 48, pad: 40 }), t, cue(1) + 1.3, 1400, 690);
    return out;
  },
});

// 7. いそいで たべるほど キーンと しやすい ／ こどもは なりやすい
SCENES.push({
  id: 'fast',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(4) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('カナダの ちゅうがくせい　アイスの たべくらべ', { fill: C.blueUi, size: 42, pad: 40 }), t, 0.4, 1100, 150);
      [[500, 'いそいで', '5びょうより みじかく', 5, 73, FAST_RED, 20, 1, IC.pain], [1420, 'ゆっくり', '30びょうより ながく', 30, 72, SLOW_RED, 9, 2, C.accent]].forEach(([x, ttl, sub, sec, n, order, m, li, col], i) => {
        const st = cue(0) + 0.9 + i * 0.5;
        let c = card(830, 500);
        c += g(stopwatch(sec, col), { x: -300, y: -166, s: 0.95 });
        c += text(-230, -186, ttl, { size: 60, w: 900, anchor: 'start', fill: mix(col, '#000', 0.15) }) + text(-230, -126, sub, { size: 36, w: 700, anchor: 'start', fill: C.muted });
        const cnt = clamp((t - cue(li) - 1.0) / Math.max(1, cueE(li) - cue(li) - 1.6)) * m;
        c += g(dotGrid(n, order, cnt), { y: 18 });
        const no = prog(t, cue(li) + 0.6, 0.4);
        c += g(text(-30, 184, `${n}にんの うち`, { size: 44, w: 700, anchor: 'end' }) + text(-6, 180, `${Math.round(Math.min(cnt, m))}にん`, { size: 76, w: 900, anchor: 'start', fill: IC.pain }) + zap(300, 176, 0.9, 0), { o: no });
        a += pop(c, t, st, x, 480);
      });
      a += pop(badge('いそいで たべるほど キーンと しやすい', { fill: C.accent, size: 46, pad: 40 }), t, cue(3) + 0.2, 960, 794);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(4) - 0.2, 0.5);
    if (bO > 0) {
      let b = '';
      b += pop(card(560, 560) + g(person(260, '#f0a35e', 0.24), { y: 160 }) + text(0, 232, 'こども', { size: 54, w: 900 }), t, cue(4), 600, 440);
      b += pop(card(560, 560) + g(person(370, '#8fa9bd', 0.15), { y: 160 }) + text(0, 232, 'おとな', { size: 54, w: 900 }), t, cue(4) + 0.3, 1320, 440);
      const zk = prog(t, frac(4, 0.3), 0.3);
      b += zapB(480, 300, 1.1, -30, t, 0, zk) + zapB(600, 262, 1.2, 0, t, 2, zk) + zapB(720, 300, 1.1, 30, t, 4, zk);
      b += zapB(1320, 196, 0.8, 0, t, 1, zk * 0.9);
      b += pop(text(0, 0, '＞', { size: 150, w: 900, fill: C.ochre }), t, frac(4, 0.3), 960, 440);
      b += pop(badge('こどもは おとなより キーンと なりやすい', { fill: C.ochre, size: 46, pad: 40 }), t, frac(4, 0.45), 960, 792);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. こわい びょうきでは ない。ゆっくり たべる
SCENES.push({
  id: 'safe',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eef7ee"/>` + topBadge();
    // まる（だいじょうぶ）
    const ok = prog(t, cue(0) + 0.5, 0.5);
    out += g(`<circle r="92" fill="${C.green}"/><path d="M -42 2 L -12 34 L 46 -32" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 300, y: 250, s: Math.max(back(ok), 0.001), o: ok });
    out += pop(text(0, 0, 'だいじょうぶ', { size: 84, w: 900, fill: C.accent, anchor: 'start' }), t, cue(0) + 0.7, 430, 215);
    out += g(text(0, 0, 'こわい びょうきの しるしでは ない', { size: 50, w: 900, anchor: 'start' }), { x: 432, y: 310, o: prog(t, frac(0, 0.4), 0.4) });
    // ゆっくり たべる（おねえちゃんが つくえで すこしずつ）
    out += kidShow('S', t, 760, 985, { s: 0.85, start: 0.2, n: 0, bubble: false, eyes: 'smile' });
    out += `<rect x="150" y="800" width="900" height="300" rx="26" fill="#e9c896"/><rect x="150" y="800" width="900" height="26" rx="13" fill="#f6dfb8"/>`;
    out += kakigori(400, 800, 4.0);
    const ph = ((t - 0.9) / 3.6) % 1, go = t < 0.9 ? 0 : ph < 0.45 ? eio(ph / 0.45) : ph < 0.6 ? 1 : 1 - eio((ph - 0.6) / 0.4);
    out += spoon(lerp(470, 738, go), lerp(566, 712, go) - Math.sin(go * Math.PI) * 30, lerp(24, -8, go), 3.2, t > 0.9 && ph < 0.5 ? 0.6 : 0, true);
    out += g(text(0, 0, 'すこしずつ…', { size: 46, w: 900, fill: C.muted }), { x: 600, y: 470 + Math.sin(t * 2) * 6, o: prog(t, cue(1) + 0.6, 0.5) });
    out += pop(badge('いちばんの よぼう', { fill: C.blueUi, size: 46, pad: 38 }), t, cue(1) + 0.2, 1460, 420);
    out += pop(text(0, 0, 'ゆっくり たべる', { size: 96, w: 900, fill: C.blueUi }), t, frac(1, 0.5), 1460, 540);
    out += kidShow('B', t, 1170, 842, { s: 0.6, start: 0.5, n: 1, bubble: false, eyes: 'smile' });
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
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'のうが いたい ばしょを まちがえる', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['くちの てんじょうが ひえる', IC.cold], ['おなじ しんけいの なかま', '#b58900'], ['のうが かんちがい', IC.pain]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      a += g(text(0, 0, '（…と かんがえられて いる）', { size: 36, w: 700, fill: C.muted }), { x: 960, y: 760, o: prog(t, 5.2, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [`<g transform="translate(-6 34)">${kakigori(0, 0, 1.5)}</g>`, 'すこしずつ、くちの まえの ほうで とかす', C.ink],
        [`<circle r="48" fill="${IC.skin}"/>` + zap(0, -18, 0.55, 0) + `<path d="M 62 50 L 26 4" stroke="${IC.skinD}" stroke-width="16" stroke-linecap="round"/><circle cx="22" cy="0" r="10" fill="${IC.skinD}"/>`, 'キーンと したら、いたい ところを ゆびで さす', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'わざと いっきに たべたり のんだり しない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, [350, 490, 670][i]);
      });
      b += g(text(0, 0, 'おでこ？ こめかみ？', { size: 40, w: 900, fill: IC.pain, anchor: 'start' }), { x: 340, y: 562, o: prog(t, frac(2, 0.6), 0.4) });
      b += pop(`<g transform="scale(-1 1)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1660, 830, { s: 0.85 });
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
    out += g(text(0, 0, 'くわしくは サイトの「あたまが キーン」のページへ ／ 出典は 概要欄に', { size: 33, w: 700, fill: '#d9e6dc' }), { x: 980, y: 799, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
