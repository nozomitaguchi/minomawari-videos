// バナナと れいぞうこ：バナナを冷蔵庫に入れると、どうして皮がまっ黒になるの？
// 出どころ：everyday-trivia trivia/banana-fridge-black.md（メモ：ideas/notes/banana-fridge.md）
const BF = { yel: '#f7d23e', yelD: '#d9ae1f', grn: '#9cc34f', blk: '#33261c', brn: '#7a5330', flesh: '#fff6dc', fleshD: '#eadfb8',
  fr: '#eef2f5', frD: '#b8c4cc', frIn: '#dff1fb', cold: '#7fc4ee', wall: '#fdf1d8', floor: '#e3c9a0', sea: '#4c9fd6', sky: '#cfeafa' };
const peelCol = (k, green = 0) => mix(mix(BF.yel, BF.grn, green), BF.blk, clamp(k));
// バナナ（まん中が 0,0、はば 380 くらい）。k=黒さ 0〜1、green=緑 0〜1、spots=茶色い点の数、face='ok'|'cold'|'weak'
function banana(k = 0, { green = 0, spots = 0, face = null, t = 0, blackDots = 0 } = {}) {
  const col = peelCol(k, green), edge = mix(col, '#000000', 0.18);
  let o = `<path d="M -176 -66 Q -150 62 0 84 Q 132 92 188 -18 L 172 -32 Q 112 30 0 24 Q -100 18 -150 -74 Z" fill="${col}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M -150 -30 Q -110 50 0 62 Q 100 66 160 -4" fill="none" stroke="${mix(col, '#ffffff', 0.35 * (1 - k))}" stroke-width="7" stroke-linecap="round" opacity="0.7"/>`;
  o += `<rect x="-186" y="-98" width="26" height="42" rx="8" fill="${mix(mix('#8a7a3a', '#6f9a3a', green), BF.blk, k * 0.7)}" transform="rotate(-12 -173 -77)"/><circle cx="182" cy="-26" r="9" fill="${BF.blk}"/>`;
  for (let i = 0; i < spots; i++) o += `<circle cx="${-120 + rnd(i, 31) * 250}" cy="${38 + Math.sin(i * 1.9) * 16 - Math.abs(-120 + rnd(i, 31) * 250 - 10) * 0.16}" r="${4 + rnd(i, 32) * 4}" fill="${BF.brn}"/>`;
  for (let i = 0; i < blackDots; i++) o += `<ellipse cx="${-110 + rnd(i, 41) * 230}" cy="${42 + Math.sin(i * 2.3) * 14 - Math.abs(-110 + rnd(i, 41) * 230 - 10) * 0.16}" rx="${9 + rnd(i, 42) * 7}" ry="${6 + rnd(i, 43) * 4}" fill="${BF.blk}" opacity="0.85"/>`;
  if (face) {
    const sh = face === 'cold' ? Math.sin(t * 40) * 2 : 0, ey = 46;
    o += `<g transform="translate(${sh} 0)">` + [-34, 34].map(dx => face === 'weak' ? `<path d="M ${dx - 10} ${ey - 4} l 20 8 m 0 -8 l -20 8" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="${dx}" cy="${ey}" r="8" fill="${C.ink}"/>`).join('') +
      (face === 'ok' ? `<path d="M -14 62 Q 0 74 14 62" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M -14 70 q 7 -8 14 0 t 14 0" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`) + '</g>';
  }
  return o;
}
// むいたバナナ（まん中 0,0）。k=皮の黒さ
function bananaPeeled(k = 1) {
  const col = peelCol(k), inn = '#f3e6b5';
  let o = `<path d="M -58 40 L -58 150 Q -58 210 0 214 Q 58 210 58 150 L 58 40 Z" fill="${col}"/>`;
  o += `<rect x="-48" y="-270" width="96" height="340" rx="48" fill="${BF.flesh}" stroke="${BF.fleshD}" stroke-width="5"/><path d="M -22 -230 L -22 20 M 16 -240 L 16 20" stroke="${BF.fleshD}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  o += `<path d="M -58 44 Q -200 20 -236 160 Q -130 120 -40 150 Z" fill="${col}"/><path d="M -58 56 Q -170 46 -206 136 Q -124 108 -46 128 Z" fill="${inn}"/>`;
  o += `<path d="M 58 44 Q 200 20 236 160 Q 130 120 40 150 Z" fill="${col}"/><path d="M 58 56 Q 170 46 206 136 Q 124 108 46 128 Z" fill="${inn}"/>`;
  o += `<path d="M -44 60 Q -30 230 20 262 Q 60 160 44 60 Z" fill="${col}"/>`;
  return o;
}
// 冷蔵庫（下のまん中が 0,0。はば 420・高さ 680）。open 0〜1 で上のとびらがあく。inner は中に描くもの（たなは y=-420）
function fridge(open = 0, inner = '', { veg = 0, t = 0 } = {}) {
  const W = 420, H = 680, k = clamp(open);
  let o = `<rect x="${-W / 2}" y="${-H}" width="${W}" height="${H}" rx="26" fill="${BF.fr}" stroke="${BF.frD}" stroke-width="8"/>`;
  o += `<rect x="${-W / 2 + 22}" y="${-H + 22}" width="${W - 44}" height="400" rx="12" fill="${BF.frIn}"/><path d="M ${-W / 2 + 22} -420 h ${W - 44} M ${-W / 2 + 22} -540 h ${W - 44}" stroke="#a9d3ea" stroke-width="8"/>`;
  o += inner;
  const dx = lerp(-W / 2 + 8, W / 2 - 8, eio(k));
  if (k < 1) o += `<rect x="${dx}" y="${-H + 8}" width="${W / 2 - 8 - dx}" height="428" rx="18" fill="${BF.fr}" stroke="${BF.frD}" stroke-width="6"/>` + (k < 0.6 ? `<rect x="${dx + 26}" y="${-H + 150}" width="16" height="130" rx="8" fill="${BF.frD}"/>` : '');
  if (k > 0.5) o += `<rect x="${W / 2 - 6}" y="${-H + 8}" width="${40 * (k - 0.5) * 2}" height="428" rx="10" fill="#dde4e9" stroke="${BF.frD}" stroke-width="6"/>`;
  o += `<rect x="${-W / 2 + 8}" y="-236" width="${W - 16}" height="226" rx="18" fill="${mix(BF.fr, '#cfeccf', veg)}" stroke="${veg > 0 ? C.accent : BF.frD}" stroke-width="${6 + veg * 4}"/><rect x="-70" y="-212" width="140" height="16" rx="8" fill="${BF.frD}"/>`;
  return o;
}
// 温度計（玉のまん中が 0,0、上へ h）。T は度（-5〜30）
const TF = T => clamp((T + 5) / 35);
function thermo(T, { h = 440, marks = [], band = null } = {}) {
  const y = T2 => -40 - (h - 60) * TF(T2);
  let o = `<rect x="-26" y="${-h}" width="52" height="${h}" rx="26" fill="#fff" stroke="#9aa7b0" stroke-width="7"/>`;
  if (band) o += `<rect x="-22" y="${y(band[1])}" width="44" height="${y(band[0]) - y(band[1])}" fill="${C.yellow}" opacity="0.55"/>`;
  o += `<rect x="-11" y="${y(T)}" width="22" height="${-y(T)}" rx="6" fill="${T < 13 ? '#3b8fd9' : C.red}"/><circle r="42" fill="${T < 13 ? '#3b8fd9' : C.red}" stroke="#9aa7b0" stroke-width="7"/>`;
  for (let d = 0; d <= 30; d += 5) o += `<line x1="26" y1="${y(d)}" x2="${d % 10 ? 40 : 50}" y2="${y(d)}" stroke="#9aa7b0" stroke-width="5" stroke-linecap="round"/>`;
  marks.forEach(([T2, s, col]) => { o += `<line x1="-44" y1="${y(T2)}" x2="64" y2="${y(T2)}" stroke="${col}" stroke-width="7" stroke-dasharray="12 8"/>` + text(78, y(T2) + 2, s, { size: 38, w: 900, anchor: 'start', fill: col }); });
  return o;
}
const snow = (x, y, r, o = 1, rot = 0) => o <= 0.01 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${clamp(o)}">` + [0, 60, 120].map(a => `<path d="M 0 ${-r} L 0 ${r} M ${-r * 0.3} ${-r * 0.7} L 0 ${-r * 0.45} L ${r * 0.3} ${-r * 0.7} M ${-r * 0.3} ${r * 0.7} L 0 ${r * 0.45} L ${r * 0.3} ${r * 0.7}" transform="rotate(${a})" stroke="${BF.cold}" stroke-width="${Math.max(4, r * 0.16)}" stroke-linecap="round" fill="none"/>`).join('') + '</g>';
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const elAt = (inner, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const kitchen = () => `<rect width="1920" height="1080" fill="${BF.wall}"/><rect y="850" width="1920" height="230" fill="${BF.floor}"/><rect y="842" width="1920" height="14" fill="#cfae7e"/>`;
const tableShape = (x, y, w = 420) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" rx="10" fill="#b98a55"/><rect x="${x - w / 2 + 30}" y="${y + 26}" width="24" height="${850 - y - 26}" fill="#a2743f"/><rect x="${x + w / 2 - 54}" y="${y + 26}" width="24" height="${850 - y - 26}" fill="#a2743f"/>`;
// 新聞紙でつつんだバナナ
const wrapped = () => `<path d="M -150 -50 L 150 -64 L 166 44 L -140 62 Z" fill="#f1efe8" stroke="#b9b4a6" stroke-width="5" stroke-linejoin="round"/>` +
  [0, 1, 2, 3].map(i => `<path d="M ${-120 + (i % 2) * 20} ${-28 + i * 22} l ${200 - (i % 2) * 60} ${-9}" stroke="#a9a498" stroke-width="6" stroke-linecap="round"/>`).join('') + `<rect x="60" y="-40" width="60" height="44" fill="#c9c4b6" transform="rotate(-3)"/>`;

// 1. つかみ：冷蔵庫に入れたら、まっ黒
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = kitchen() + topBadge();
    const a = cue(1), D = cueE(1) - cue(1), at = k => a + D * k;
    // 窓（昼 → 夜 → 朝）
    const night = win(t, at(0.34), at(0.62), D * 0.1);
    out += `<rect x="560" y="170" width="330" height="250" rx="16" fill="${mix('#bfe3f7', '#1f2b4a', night)}" stroke="#c9a876" stroke-width="14"/>`;
    out += sunDisc(lerp(640, 800, prog(t, at(0.6), D * 0.2)), 250 + night * 220, 34, 0, { glow: 0.4 * (1 - night) }).replace(/<circle/g, `<circle opacity="${1 - night}"`).replace(/opacity="[^"]*" opacity=/g, 'opacity=');
    out += g(`<path d="M 14 -34 A 36 36 0 1 0 14 34 A 27 27 0 1 1 14 -34 Z" fill="${C.yellow}"/>`, { x: 730, y: 290, o: night });
    out += `<path d="M 725 170 v 250 M 560 295 h 330" stroke="#c9a876" stroke-width="10"/>`;
    out += pop(badge('つぎのひ', { fill: C.ochre, size: 46 }), t, at(0.62), 330, 470, { end: cueE(1) + 0.3 });
    // 冷蔵庫とバナナ
    const FX = 1330, FY = 850;
    const open = Math.max(win(t, at(0.02), at(0.3), D * 0.07), prog(t, at(0.74), D * 0.08));
    const mv = eio(prog(t, at(0.1), D * 0.12));
    const inFr = mv >= 1, blk = t > at(0.5) ? 1 : 0;
    const bx = lerp(330, FX - 10, mv), by = lerp(600, FY - 470, mv) - Math.sin(mv * Math.PI) * 120;
    const ban = g(banana(blk), { x: 0, y: 0, s: lerp(0.9, 0.72, mv) });
    out += elAt(fridge(open, inFr ? g(ban, { x: -10, y: -470 }) : ''), FX, FY, 1);
    out += tableShape(330, 660, 460);
    if (!inFr) out += g(ban, { x: bx, y: by });
    if (inFr && open > 0.6 && blk) out += [0, 1, 2].map(i => snow(FX - 150 + i * 110, FY - 600 + Math.sin(t * 2 + i) * 10, 16, 0.8, t * 30)).join('');
    // 子どもたち
    out += kidShow('S', t, 760, 850, { s: 0.5, start: 0.3, n: 0, side: 'right', look: [7, -2], enter: 'pop', eyes: t > at(0.8) ? 'wide' : 'open' });
    out += kidShow('B', t, 600, 850, { s: 0.5, start: 0.5, n: 1, bubble: false, look: [7, -2], enter: 'pop', eyes: t > at(0.8) ? 'wide' : 'open' });
    // ふしぎ
    const qO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (qO > 0) {
      const c = card(760, 350) + g(banana(0), { x: -220, y: -40, s: 0.62 }) + g(banana(1), { x: 220, y: -40, s: 0.62 }) +
        `<path d="M -60 -30 h 100 m -30 -26 l 30 26 l -30 26" stroke="${C.ochre}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + text(0, -100, '？', { size: 90, w: 900, fill: C.ochre }) + text(0, 96, 'ひやした だけなのに、どうして？', { size: 38, w: 900 });
      out += g(c, { x: 560, y: 330 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: qO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.ochre}">バナナ</tspan>を <tspan fill="${C.blueUi}">れいぞうこ</tspan>に いれると、</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして かわが まっくろに なるの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(banana(0), { x: -260, s: 0.7 }) + `<path d="M -50 0 h 90 m -30 -26 l 30 26 l -30 26" stroke="${C.ochre}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + g(banana(1), { x: 260, s: 0.7 }), t, t0 + 1.8, 960, 750);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'れいぞうこの なかで、じゅくしすぎるから'], ['②', 'ほかの たべものの いろが、うつるから'], ['③', 'さむすぎて、かわが いたむから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('S', t, 1710, 900, { s: 0.72, start: 0, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7], enter: 'pop' });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1620, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. バナナは暖かい国のくだもの。船でも 13〜14度
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -14 0 Q -30 -160 6 -300 L 30 -296 Q 6 -160 16 0 Z" fill="#9a7a4a"/>` +
  [-150, -100, -40, 30, 80].map(a => `<path d="M 16 -300 Q ${Math.cos(a * Math.PI / 180) * 150} ${-300 + Math.sin(a * Math.PI / 180) * 110 - 60} ${16 + Math.cos(a * Math.PI / 180) * 230} ${-300 + Math.sin(a * Math.PI / 180) * 150} Q ${Math.cos(a * Math.PI / 180) * 130} ${-300 + Math.sin(a * Math.PI / 180) * 60} 16 -300 Z" fill="#4c9a41"/>`).join('') +
  `<g transform="translate(40 -250) rotate(70) scale(0.28)">${banana(0, { green: 1 })}</g><g transform="translate(64 -240) rotate(84) scale(0.28)">${banana(0, { green: 1 })}</g></g>`;
SCENES.push({
  id: 'warm',
  draw(t) {
    const sh = eio(prog(t, cue(2) - 0.5, 1.0));   // 島 → 海の上
    let out = `<rect width="1920" height="1080" fill="${BF.sky}"/>` + topBadge();
    out += sunDisc(1560 + sh * 500, 210, 80, 0);
    out += cloud(500 - sh * 300, 230, 0.8) + cloud(1150 - sh * 300, 160, 0.6, '#fff', 0.85);
    out += `<rect y="700" width="1920" height="380" fill="${BF.sea}"/>` + [0, 1, 2, 3, 4, 5].map(i => `<path d="M ${((i * 380 + t * 40) % 2280) - 200} ${740 + (i % 3) * 60} q 40 -22 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`).join('');
    // 島
    const isl = g(`<ellipse cx="0" cy="40" rx="560" ry="130" fill="#ecd9a0"/><ellipse cx="-40" cy="10" rx="430" ry="86" fill="#8fcf7c"/>` + palm(-250, 0, 1.25) + palm(60, 10, 1.0) + palm(280, 20, 0.8), { x: 560 - sh * 1400, y: 700 });
    out += isl;
    out += pop(badge('あたたかい くに', { fill: '#d4612a', size: 50 }), t, cue(0) + 0.6, 560, 190, { end: cue(2) - 0.4 });
    // バナナ（寒いのが苦手）
    const cold = win(t, cue(1) + 0.2, cue(2) - 0.5, 0.3);
    const bO = 1 - prog(t, cue(2) - 0.6, 0.4);
    if (bO > 0) {
      out += g(g(banana(0, { face: cold > 0.5 ? 'cold' : 'ok', t }), { s: 1.25 }) + [0, 1, 2].map(i => snow(-180 + i * 180, -170 + Math.sin(t * 3 + i * 2) * 14, 34, cold, t * 40 + i * 20)).join(''), { x: 1330, y: 440, o: bO * prog(t, cue(0) + 1.0, 0.4) });
      out += pop(badge('さむいのが にがて', { fill: C.blueUi, size: 48 }), t, cue(1) + 0.4, 1330, 640, { end: cue(2) - 0.5 });
    }
    // 船（右へ進む。へさきが右）
    if (sh > 0) {
      const sx = lerp(-300, 760, eo(prog(t, cue(2) - 0.4, 2.4))) + (t - cue(2)) * 12, bob = Math.sin(t * 1.8) * 6;
      const dots = Math.round(8 * prog(t, cue(3) + 1.6, 1.6)), warm = t < cue(3) + 0.6;
      let s = `<path d="M -330 0 L 300 0 L 400 -90 L -360 -90 Z" fill="#3d5a73"/><rect x="-360" y="-104" width="770" height="18" rx="6" fill="#e9eef2"/><rect x="-330" y="-250" width="150" height="150" rx="10" fill="#f4f6f8"/><rect x="-306" y="-226" width="100" height="40" rx="6" fill="#9fd0ea"/><rect x="-290" y="-310" width="40" height="64" fill="#c4553f"/>`;
      s += `<rect x="-150" y="-290" width="500" height="186" rx="14" fill="#fff" stroke="#9aa7b0" stroke-width="7"/>`;
      [[-60, -230], [100, -230], [260, -230], [20, -150], [180, -150]].forEach(([x, y], i) => { s += g(banana(0, { green: 1, blackDots: warm ? 0 : Math.max(0, dots - i) > 0 ? 3 : 0 }), { x, y, s: 0.36 }); });
      out += g(s, { x: sx, y: 770 + bob });
      // 温度計
      const T = lerp(13.5, 6, eio(prog(t, cue(3) + 0.4, 1.4)));
      out += g(card(520, 620) + g(thermo(T, { h: 420, band: [13, 14], marks: [[13.5, '13〜14ど', '#c8602c']] }), { x: -130, y: 250 }) + text(0, -262, 'ふねの なかの おんど', { size: 38, w: 900 }), { x: 1560, y: 440, o: prog(t, cue(2) + 0.3, 0.5) });
      out += pop(badge('それより さむいと…', { fill: C.blueUi, size: 40 }), t, cue(3) + 0.3, 1560, 800);
      out += pop(badge('くろい てんが できる', { fill: BF.blk, size: 46 }), t, cue(3) + 2.2, 700, 330);
    }
    return out;
  },
});

// 4. 13度より寒いと、皮の細胞がこわれて黒くなる
function cellGrid(t, br, dk) {
  // br 0〜1：こわれぐあい、dk 0〜1：黒さ
  let o = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c, x = -270 + c * 180 + (r % 2) * 40 - 20, y = -240 + r * 160;
    const bk = clamp(br * 1.6 - rnd(i, 51) * 0.6), d = clamp(dk * 1.7 - rnd(i, 52) * 0.7);
    const fill = mix('#fbeea8', '#4a3626', d), jx = Math.sin(i * 3.1) * 10 * bk, jy = Math.cos(i * 2.3) * 8 * bk;
    o += `<g transform="translate(${x + jx} ${y + jy}) rotate(${Math.sin(i * 1.7) * 7 * bk})"><rect x="-80" y="-68" width="160" height="136" rx="30" fill="${fill}" stroke="${mix('#c9a83a', '#2a1e16', d)}" stroke-width="8" ${bk > 0.3 ? 'stroke-dasharray="46 22"' : ''}/>`;
    o += `<circle cx="${-24}" cy="-10" r="20" fill="${mix('#e6c85a', '#2a1e16', d)}"/>`;
    if (bk > 0.3) o += `<path d="M 20 -68 l -14 34 l 22 20 l -16 38 l 18 44" fill="none" stroke="${mix('#8a6a20', '#1a120c', d)}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp((bk - 0.3) * 3)}"/>`;
    o += '</g>';
  }
  return o;
}
SCENES.push({
  id: 'cells',
  draw(t) {
    let out = kitchen() + topBadge();
    const FX = 330, FY = 850;
    const br = prog(t, cue(2) + 2.0, 2.6), dk = prog(t, cue(3) + 2.2, 3.2);
    const open = prog(t, 0.3, 0.6) * (1 - prog(t, cue(0) + 2.6, 0.6));
    const mv = eio(prog(t, cue(0) + 1.0, 1.2));
    const ban = g(banana(dk), { s: lerp(0.9, 0.7, mv) });
    out += elAt(fridge(open, mv >= 1 ? g(ban, { x: -10, y: -470 }) : ''), FX, FY, 1);
    if (mv < 1) out += g(ban, { x: lerp(820, FX - 10, mv), y: lerp(520, FY - 470, mv) - Math.sin(mv * Math.PI) * 100 });
    // 温度くらべ
    const tO = win(t, cue(1) - 0.2, cue(2) + 1.4, 0.4);
    if (tO > 0) {
      const T = lerp(13.5, 4, eio(prog(t, cue(1) + 1.6, 1.8)));
      let c = card(760, 620) + g(thermo(T, { h: 420, marks: [[13, '13ど', '#c8602c']] }), { x: -240, y: 250 });
      c += text(150, -230, 'ふねの なか', { size: 40, w: 900, fill: '#c8602c' }) + text(150, -170, '13〜14ど', { size: 56, w: 900, fill: '#c8602c' });
      c += g(text(150, 40, 'れいぞうこの なか', { size: 40, w: 900, fill: C.blueUi }) + text(150, 104, 'ずっと さむい', { size: 56, w: 900, fill: C.blueUi }) + snow(10, 210, 30, 1, t * 30) + snow(150, 210, 30, 1, -t * 30) + snow(290, 210, 30, 1, t * 30), { o: prog(t, cue(1) + 1.8, 0.5) });
      out += g(c, { x: 1260, y: 440, o: tO });
    }
    // ルーペ：皮の細胞
    const lO = prog(t, cue(2) + 0.6, 0.6);
    if (lO > 0) {
      const LX = 1250, LY = 440, R = 330;
      let v = `<clipPath id="cellc"><circle r="${R}"/></clipPath><g clip-path="url(#cellc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="${mix('#f6dc70', '#3a2a1e', dk * 0.8)}"/>${cellGrid(t, br, dk)}`;
      // 酵素のはたらきでできた黒いもの
      const ez = prog(t, cue(3) + 0.3, 1.2);
      if (ez > 0) for (let i = 0; i < 14; i++) { const x = -250 + rnd(i, 61) * 500, y = -250 + rnd(i, 62) * 500, k = clamp(ez * 1.5 - rnd(i, 63) * 0.5); v += `<circle cx="${x + Math.sin(t * 2 + i) * 14}" cy="${y + Math.cos(t * 1.7 + i) * 14}" r="${14 * k}" fill="#e8892e" stroke="#fff" stroke-width="4"/>`; }
      v += [0, 1, 2, 3].map(i => snow(-210 + i * 140, -260 + ((t * 70 + i * 90) % 560), 26, win(t, cue(2) + 1.4, cue(3) + 0.5, 0.4), t * 40)).join('');
      v += `</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/>`;
      out += g(v, { x: LX, y: LY, s: lerp(0.6, 1, eo(lO)), o: lO });
      out += g(`<path d="M ${FX + 150} ${FY - 470} L ${LX - R + 30} ${LY - 60}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: lO * (1 - open) });
      out += pop(badge('かわの さいぼう', { fill: C.blueUi, size: 42 }), t, cue(2) + 1.0, 730, 190, { end: cue(2) + 3.4 });
      out += pop(badge('さいぼうが こわれる', { fill: C.redUi, size: 46 }), t, cue(2) + 3.4, 730, 190, { end: cue(3) + 0.2 });
      out += pop(badge('こうその はたらき', { fill: '#d0761f', size: 44 }), t, cue(3) + 0.5, 730, 190, { end: cue(3) + 3.2 });
      out += pop(badge('かわが くろく かわる', { fill: BF.blk, size: 46 }), t, cue(3) + 3.2, 730, 190);
    }
    out += kidShow('B', t, 700, 850, { s: 0.5, start: cue(3) + 4.0, n: 0, side: 'left' });
    return out;
  },
});

// 5. 低温障害
SCENES.push({
  id: 'teion',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('ていおん しょうがい', { fill: C.blueUi, size: 64, pad: 50 }), t, cue(0) + 0.3, 960, 200);
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      // 温度計：こおる / 寒すぎる / ちょうどいい
      const tk = prog(t, cue(0) + 1.2, 0.5);
      const T = lerp(18, 5, eio(prog(t, cue(1) + 0.6, 2.0)));
      a += g(g(thermo(T, { h: 440, marks: [[0, '', '#3b8fd9']] }), { x: 0, y: 250 }) +
        g(`<rect x="90" y="150" width="330" height="76" rx="20" fill="#dcecf7"/>` + text(255, 190, 'こおる', { size: 40, w: 900, fill: '#3b8fd9' }), { o: prog(t, cue(1) + 0.4, 0.4) }) +
        g(`<rect x="90" y="20" width="330" height="110" rx="20" fill="${C.blueUi}"/>` + text(255, 54, 'こおらないけど', { size: 34, w: 900, fill: '#fff' }) + text(255, 100, 'さむすぎる', { size: 42, w: 900, fill: '#fff' }), { o: prog(t, cue(1) + 2.2, 0.4) }), { x: 420, y: 480, o: tk });
      // バナナ（元気 → ぐったり）
      const weak = prog(t, cue(1) + 2.6, 1.0), dkk = prog(t, cue(1) + 3.0, 3.0) * 0.8;
      a += g(g(banana(dkk, { face: weak > 0.6 ? 'weak' : weak > 0.1 ? 'cold' : 'ok', t }), { s: 1.3, r: weak * 8 }), { x: 1330, y: 440, o: tk });
      a += pop(chipsRow([['やさい', C.accent], ['くだもの', '#d4612a']], t, 0, 0, { start: cue(1) + 4.4, step: 0.5, size: 40 }) + '', t, cue(1) + 4.2, 1330, 640, { end: cue(2) - 0.2 });
      a += pop(badge('さむすぎて いたむ', { fill: C.redUi, size: 46 }), t, cue(1) + 5.6, 1330, 740, { end: cue(2) - 0.2 });
      a += pop(card(820, 130, { fill: C.ochreSoft }) + text(0, 2, 'いきた はたらきが できなくなる', { size: 46, w: 900 }), t, cue(2) + 0.3, 1330, 700);
      out += g(a, { o: aO });
    }
    // 香川県の資料：10度以下で皮が茶色く
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const T = lerp(16, 9, eio(prog(t, cue(3) + 1.8, 1.6))), bk = prog(t, cue(3) + 3.6, 2.4);
      let b = pop(badge('かがわけんの しりょう', { fill: C.ochre, size: 40 }), t, cue(3) + 0.2, 960, 330);
      b += g(thermo(T, { h: 380, marks: [[10, '10ど', C.blueUi]] }), { x: 500, y: 790 });
      b += g(banana(0, {}), { x: 1250, y: 560, s: 1.2 }) + g(g(banana(0, {}).replace(new RegExp(BF.yel, 'g'), '#8a5a2c').replace(/stroke="#[0-9a-f]{6}" stroke-width="5"/, 'stroke="#6e4520" stroke-width="5"'), { x: 1250, y: 560, s: 1.2 }), { o: bk });
      b += pop(badge('10ど いかで、かわが ちゃいろに', { fill: BF.brn, size: 44 }), t, cue(3) + 3.8, 1250, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 皮が黒くても、中身はだいじょうぶ
SCENES.push({
  id: 'inside',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const pk = prog(t, cue(0) + 1.4, 0.5);
    out += g(g(banana(1), { s: 1.5 }), { x: 1050, y: 470, o: 1 - pk, s: lerp(1, 0.9, pk) });
    if (pk > 0) {
      out += g(bananaPeeled(1), { x: 1050, y: 500, o: pk, s: Math.max(back(pk), 0.001) * 1.15 });
      const sp = prog(t, cue(0) + 2.2, 0.5);
      out += sparkleB(930, 250, 30, sp) + sparkleB(1180, 330, 22, sp) + sparkleB(1160, 200, 16, sp);
    }
    out += pop(badge('かわは まっくろ', { fill: BF.blk, size: 46 }), t, 0.5, 480, 330, { end: cue(0) + 1.4 });
    out += pop(badge('なかみは しろい まま', { fill: C.accent, size: 50 }), t, cue(0) + 2.4, 470, 330);
    out += pop(badge('なかみに えいきょう なし', { fill: C.blueUi, size: 44 }), t, cue(1) + 0.5, 470, 450);
    out += pop(card(560, 130, { fill: C.ochreSoft }) + text(0, 2, 'きれいなら おいしい', { size: 46, w: 900 }), t, cue(2) + 0.4, 450, 600);
    out += pop(`<g transform="scale(-0.62 0.62)">${chameleon(NOW.t, { holdLens: true, mouth: lineOf('K') ? 'open' : 'smile' })}</g>`, t, cue(2) + 0.2, 1640, 850);
    out += talkBubble('K', 1560, 600, 1570, 742);
    return out;
  },
});
const sparkleB = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;

// 7. 緑のバナナは、冷蔵庫では熟さない
SCENES.push({
  id: 'green',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：緑のまま
    const k1 = prog(t, 0.2, 0.5);
    let a = card(820, 640) + text(0, -260, 'みどりの バナナ', { size: 46, w: 900, fill: '#5c8a2a' });
    a += g(fridge(1, g(banana(0, { green: 1 }), { x: -10, y: -470, s: 0.7 })), { x: -150, y: 250, s: 0.62 });
    a += g(cross(-150, -40, 0.9), { o: prog(t, cue(0) + 3.4, 0.25), s: 1 });
    a += pop(badge('じゅくさない', { fill: C.redUi, size: 46 }), t, cue(0) + 3.8, 190, 0);
    a += g(text(190, 90, 'みどりの まま', { size: 38, w: 900, fill: C.muted }), { o: prog(t, cue(0) + 4.4, 0.4) });
    out += g(a, { x: 500, y: 480, o: k1, s: lerp(0.95, 1, eo(k1)) });
    // 右：熟してから
    const k2 = prog(t, cue(1) - 0.2, 0.5);
    if (k2 > 0) {
      const sp = Math.round(12 * prog(t, cue(1) + 2.6, 1.6));
      let b = card(900, 640) + text(0, -260, 'じゅくしてから いれる', { size: 46, w: 900, fill: C.ochre });
      b += g(banana(0, { spots: sp }), { x: 0, y: -60, s: 1.35 });
      b += pop(badge('ちゃいろい てん', { fill: BF.brn, size: 42 }), t, cue(1) + 3.2, -190, 130);
      b += pop(badge('シュガースポット', { fill: BF.brn, size: 42 }), t, cue(1) + 4.2, 210, 130);
      b += pop(card(520, 110, { fill: C.accentSoft }) + text(0, 2, 'たべごろ！', { size: 54, w: 900, fill: C.accent }), t, cue(1) + 5.8, 0, 240);
      out += g(b, { x: 1400, y: 480, o: k2, s: lerp(0.95, 1, eo(k2)) });
    }
    return out;
  },
});

// 8. 入れるときは、1本ずつ新聞紙でつつんで野菜室へ
SCENES.push({
  id: 'wrap',
  draw(t) {
    let out = kitchen() + topBadge();
    const D0 = cueE(0) - cue(0);
    const sep = eio(prog(t, cue(0) + D0 * 0.25, 0.9)), wr = prog(t, cue(0) + D0 * 0.62, 0.7);
    const go = eio(prog(t, cue(1) + D0 * 0.0 + 3.6, 1.2));
    out += tableShape(600, 640, 900);
    // 3本 → 1本ずつ
    [0, 1, 2].forEach(i => {
      const x0 = 560 + i * 26, y0 = 520 + i * 8, x1 = 300 + i * 300, y1 = 560;
      let x = lerp(x0, x1, sep), y = lerp(y0, y1, sep);
      const w = clamp(wr * 1.4 - i * 0.2);
      if (i === 1 && go > 0) { x = lerp(x1, 1500, go); y = lerp(y1, 730, go) - Math.sin(go * Math.PI) * 60; }
      const sc = i === 1 ? lerp(0.62, 0.5, go) : 0.62;
      if (!(i === 1 && go >= 1)) out += g(g(banana(0, { spots: 5 }), { o: 1 - w }) + g(wrapped(), { o: w, s: 1.25 }), { x, y, s: sc, r: lerp(-16 + i * 8, 0, sep) });
    });
    out += pop(badge('1ぽんずつ きりはなす', { fill: C.accent, size: 44 }), t, cue(0) + D0 * 0.25, 600, 270, { end: cue(0) + D0 * 0.62 });
    out += pop(badge('しんぶんし などで つつむ', { fill: C.ochre, size: 44 }), t, cue(0) + D0 * 0.62, 600, 270, { end: cue(1) + 3.4 });
    // 冷蔵庫（野菜室）
    const FX = 1500, FY = 850, veg = prog(t, cue(1) + 3.0, 0.5);
    out += elAt(fridge(0, '', { veg }) + (go >= 1 ? g(wrapped(), { x: 0, y: -120, s: 0.62 }) : ''), FX, FY, 1);
    // 冷たい空気があたらない
    const cO = win(t, cue(1) + 0.2, cue(1) + 3.4, 0.4);
    if (cO > 0) [0, 1, 2].forEach(i => {
      const f = ((t * 0.5 + i / 3) % 1), x = 600 + (i - 1) * 150, y = lerp(320, 470, f);
      out += snow(x, y, 22, cO * (1 - prog(f, 0.75, 0.25)), t * 60);
      out += `<path d="M ${x - 60} 492 q 60 -40 120 0" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-linecap="round" opacity="${cO * prog(f, 0.7, 0.2) * (1 - prog(f, 0.9, 0.1))}"/>`;
    });
    out += pop(badge('つめたい くうきが ちょくせつ あたらない', { fill: C.blueUi, size: 38 }), t, cue(1) + 0.6, 600, 160, { end: cue(1) + 3.4 });
    out += pop(badge('やさいしつへ', { fill: C.accent, size: 50 }), t, cue(1) + 3.4, 1010, 400);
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
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'さむすぎて、かわが いたむから', { size: 58, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['バナナは さむいのが にがて', '#d4612a'], ['かわの さいぼうが こわれる', C.blueUi], ['なかみは だいじょうぶ', C.accent]], t, 960, 660, { size: 32, start: 2.6, step: 1.2, gap: 48 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [g(banana(0), { s: 0.2, y: -18 }) + g(banana(0), { s: 0.2, y: 22 }), 'おなじ ふさの 2ほんを、れいぞうこと へやに おく', C.ink],
        [g(banana(0), { s: 0.2, y: -18 }) + g(banana(1), { s: 0.2, y: 22 }), 'つぎのひ、かわの いろを くらべる', C.ink],
        [g(bananaPeeled(1), { s: 0.16, y: 6 }), 'おとなに むいて もらって、なかみも くらべる', C.ink],
        [warnIcon(0.8), 'なかみが いたんで いたら、たべない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 340 + i * 130);
      });
      b += pop(`<g transform="scale(-0.8 0.8)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1680, 830, { s: 1 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「バナナ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
