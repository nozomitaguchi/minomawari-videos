// みのまわり図鑑 動画「息をずっと止めていられないのは、どうして？」（いきを とめる）
// 出どころ：everyday-trivia trivia/breathing-hold.md
// 体の中の絵（脳・肺・血管・センサーの場所）は わかりやすくした絵で、本物の形や比率ではない

// ---------- 道具 ----------
const BH = {
  skin: '#f6d6bd', skinDk: '#e3b596', hair: '#4b3226', cheek: '#f2a99a', shirt: '#7fb3d0', shirtDk: '#5d93b3',
  brain: '#f4b6c0', brainDk: '#c97a8c', stem: '#b86a80', lung: '#f6a9a0', lungDk: '#cf6f66', pipe: '#dd8f86',
  blood: '#d8483c', bloodDk: '#a52e24', dia: '#b8533f', co2: '#8d949c', co2Dk: '#5f666e', o2: '#3f93dc', sens: '#ffcf24', sig: '#f6a500',
};
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const dot = (x, y, r, col, o = 1) => o <= 0.01 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${mix(col, '#000000', 0.3)}" stroke-width="${Math.max(2, r * 0.22)}" opacity="${clamp(o)}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="#fff" opacity="${0.6 * clamp(o)}"/>`;
const titleAt = (str, t, st, en = 1e9, col = C.ink, x = 1150, y = 190, size = 44) => pop(badge(str, { fill: col, size }), t, st, x, y, { end: en });
function flowRow(items, t, cx, y, { size = 36, gap = 60, start = 0, step = 0.8 } = {}) {
  const ws = items.map(([s]) => tw(s, size, 700, 0.04) + 68), tot = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - tot / 2, out = '';
  items.forEach(([s, col], i) => { const st = start + i * step; out += pop(badge(s, { fill: col, size }), t, st, x + ws[i] / 2, y); if (i) out += g(arrow2(x - gap + 10, y, x - 10, y, C.ochre, 9), { o: prog(t, st - 0.2, 0.3) }); x += ws[i] + gap; });
  return out;
}
// 体の絵（むねのまん中が原点。頭の上 -480、下 270）
//   inf: 肺のふくらみ（-1〜1）。see: 中を見せる（0 = ふつうの顔と かみ）。eyes: open|closed|tight、mouth: smile|shut|o|puff
//   center: 呼吸中枢を光らせる 0〜1。sig: 合図のつぶを流す 0〜1。sens: センサーを光らせる 0〜1。co2: 二酸化炭素のつぶの数。red: 顔の赤み 0〜1
//   diaHi: 横隔膜を光らせる 0〜1、jit: 横隔膜のふるえ（px）
function breathBody(t, { inf = 0, see = 1, eyes = 'open', mouth = 'smile', center = 0, sig = 0, sens = 0, co2 = 0, red = 0, diaHi = 0, jit = 0, seed = 1 } = {}) {
  const skin = mix(BH.skin, '#f29a8a', red * 0.55), puff = mouth === 'puff';
  let s = `<rect x="-190" y="-160" width="380" height="430" rx="90" fill="${BH.shirt}"/><rect x="-44" y="-200" width="88" height="80" fill="${skin}"/>`;
  s += `<circle cx="-150" cy="-320" r="24" fill="${skin}" stroke="${BH.skinDk}" stroke-width="5"/><circle cx="150" cy="-320" r="24" fill="${skin}" stroke="${BH.skinDk}" stroke-width="5"/>`;
  s += `<circle cx="0" cy="-330" r="150" fill="${skin}" stroke="${BH.skinDk}" stroke-width="6"/>`;
  if (see > 0) {
    let br = `<path d="M -106 -388 C -112 -444 -52 -466 0 -454 C 52 -466 112 -444 106 -388 C 106 -346 60 -330 0 -332 C -60 -330 -106 -346 -106 -388 Z" fill="${BH.brain}" stroke="${BH.brainDk}" stroke-width="5"/>`;
    br += `<path d="M 0 -452 L 0 -336 M -70 -420 Q -40 -400 -62 -372 M 66 -424 Q 38 -400 60 -370 M -30 -440 Q -20 -410 -34 -388 M 30 -438 Q 22 -412 34 -386" fill="none" stroke="${BH.brainDk}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
    if (center > 0) br += `<circle cx="0" cy="-304" r="${40 + 6 * Math.sin(t * 6)}" fill="${BH.sens}" opacity="${0.55 * center}"/>`;
    br += `<rect x="-17" y="-338" width="34" height="66" rx="15" fill="${mix(BH.stem, '#f2a200', center)}" stroke="${BH.brainDk}" stroke-width="4"/>`;
    s += g(br, { o: see });
  } else s += `<path d="M -151 -330 A 151 151 0 0 1 151 -330 Q 136 -398 84 -404 Q 42 -380 0 -404 Q -42 -380 -84 -404 Q -136 -398 -151 -330 Z" fill="${BH.hair}"/>`;
  // 顔
  const ey = -252, my = -212;
  [-1, 1].forEach(sd => { const x = sd * 50;
    if (eyes === 'closed') s += `<path d="M ${x - 14} ${ey} Q ${x} ${ey + 9} ${x + 14} ${ey}" fill="none" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>`;
    else if (eyes === 'tight') s += `<path d="M ${x - sd * 13} ${ey - 11} L ${x + sd * 11} ${ey} L ${x - sd * 13} ${ey + 11}" fill="none" stroke="#3a2a22" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    else s += `<ellipse cx="${x}" cy="${ey}" rx="9" ry="${(t % 3.9) > 3.75 ? 2 : 12}" fill="#3a2a22"/>`;
    s += `<circle cx="${sd * (puff ? 88 : 84)}" cy="${my - 6}" r="${puff ? 34 : 17}" fill="${BH.cheek}" opacity="${puff ? 0.85 : 0.6}"/>`; });
  if (mouth === 'o') s += `<ellipse cx="0" cy="${my + 2}" rx="20" ry="24" fill="#8e3b33"/>`;
  else if (mouth === 'shut' || puff) s += `<path d="M -14 ${my} L 14 ${my}" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/>`;
  else s += `<path d="M -18 ${my - 4} Q 0 ${my + 14} 18 ${my - 4}" fill="none" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>`;
  if (see <= 0) return s;
  // むねの中
  let c = `<rect x="-164" y="-134" width="328" height="368" rx="70" fill="#fff6ee" opacity="0.94"/>`;
  c += `<path d="M 0 -196 L 0 -78 M 0 -78 Q -34 -60 -70 -36 M 0 -78 Q 34 -60 70 -36" stroke="${BH.pipe}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
  const k = 1 + 0.07 * inf;
  [-1, 1].forEach(sd => { c += `<ellipse cx="${sd * 94}" cy="26" rx="${60 * k}" ry="${108 * k}" fill="${BH.lung}" stroke="${BH.lungDk}" stroke-width="6"/><path d="M ${sd * 94} -50 L ${sd * 94} 60 M ${sd * 94} -10 L ${sd * 122} 20 M ${sd * 94} 20 L ${sd * 66} 50" stroke="${BH.lungDk}" stroke-width="5" stroke-linecap="round" opacity="0.5" fill="none"/>`; });
  // 心臓・太い血管・首の血管
  c += `<path d="M 26 -40 L 26 -204" stroke="${BH.blood}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M 10 60 L 10 -6 Q 10 -40 36 -40 Q 60 -40 60 -12 L 60 20" stroke="${BH.bloodDk}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M 10 60 L 10 -6 Q 10 -40 36 -40 Q 60 -40 60 -12 L 60 20" stroke="${BH.blood}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  c += `<path d="M 4 44 C -30 24 -44 70 4 112 C 52 70 38 24 4 44 Z" fill="${BH.blood}" stroke="${BH.bloodDk}" stroke-width="5" stroke-linejoin="round" transform="translate(0 ${2 * Math.sin(t * 7)})"/>`;
  // 横隔膜
  const dy = 8 * inf + jit;
  if (diaHi > 0) c += `<path d="M -160 ${166 + dy} Q 0 ${116 + dy} 160 ${166 + dy}" fill="none" stroke="${BH.sens}" stroke-width="40" stroke-linecap="round" opacity="${diaHi * (0.55 + 0.3 * Math.sin(t * 8))}"/>`;
  c += `<path d="M -160 ${166 + dy} Q 0 ${116 + dy} 160 ${166 + dy}" fill="none" stroke="${BH.dia}" stroke-width="13" stroke-linecap="round"/>`;
  // 二酸化炭素のつぶ
  for (let i = 0; i < Math.floor(co2); i++) { const x = (rnd(i + seed * 17, 1) - 0.5) * 280, y = -100 + rnd(i + seed * 17, 2) * 300; c += dot(x + Math.sin(t * 1.4 + i) * 5, y + Math.cos(t * 1.8 + i * 2) * 5, 11, BH.co2, clamp(co2 - i)); }
  // 合図のつぶ（呼吸中枢 → むね）
  if (sig > 0) for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; c += `<circle cx="${-14 + (i % 2) * 4}" cy="${lerp(-270, -90, f)}" r="9" fill="${BH.sig}" stroke="#fff" stroke-width="3" opacity="${sig * Math.sin(f * Math.PI)}"/>`; }
  // センサー
  if (sens > 0) [[0, -304], [26, -180], [38, -40]].forEach(([x, y], i) => { c += `<circle cx="${x}" cy="${y}" r="${24 + 5 * Math.sin(t * 6 + i * 2)}" fill="${BH.sens}" opacity="${0.45 * sens}"/><circle cx="${x}" cy="${y}" r="12" fill="${BH.sens}" stroke="#a87400" stroke-width="4" opacity="${sens}"/>`; });
  return s + g(c, { o: see });
}
const co2Dot = (x, y, r = 14, o = 1) => dot(x, y, r, BH.co2, o);
// 二酸化炭素のメーター（下のまん中が原点）
function gauge(level, t, { h = 340, w = 100, hot = 0 } = {}) {
  const lv = clamp(level), col = mix(BH.co2, C.red, hot);
  let o = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="22" fill="#fff" stroke="${BH.co2Dk}" stroke-width="7"/><rect x="${-w / 2 + 10}" y="${-10 - (h - 20) * lv}" width="${w - 20}" height="${(h - 20) * lv}" rx="14" fill="${col}"/>`;
  for (let i = 1; i < 4; i++) o += `<line x1="${w / 2 - 26}" y1="${-h * i / 4}" x2="${w / 2 - 6}" y2="${-h * i / 4}" stroke="${BH.co2Dk}" stroke-width="5" stroke-linecap="round"/>`;
  return o + ctext(0, 46, 'にさんかたんそ', { size: 32, w: 900, fill: BH.co2Dk });
}
const clockIcon = (s = 1, t = 0) => g(`<circle r="40" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/><line x1="0" y1="0" x2="0" y2="-26" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" transform="rotate(${t * 60})"/><circle r="5" fill="${C.ink}"/><rect x="-8" y="-56" width="16" height="12" rx="4" fill="${C.blueUi}"/>`, { s });
// ふっと出る いき（白いけむり）
const puffs = (x, y, k, dir = 1) => { let o = ''; for (let i = 0; i < 6; i++) { const f = clamp(k * 1.3 - i * 0.06); if (f <= 0) continue; const a = (rnd(i, 3) - 0.5) * 0.9; o += `<circle cx="${x + dir * Math.cos(a) * f * 230}" cy="${y + Math.sin(a) * f * 230}" r="${14 + 26 * f}" fill="#fff" stroke="#bcd3e0" stroke-width="5" opacity="${(1 - f) * 0.95}"/>`; } return o; };

// 1. つかみ：「せーの」で息を止める → 苦しくなって「ぷはっ」
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), BX = 640, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="#fdf3dc"/><rect y="800" width="1920" height="280" fill="#ead9b4"/>`;
    out += `<rect x="1300" y="110" width="330" height="230" rx="16" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="1465" y1="110" x2="1465" y2="340" stroke="#fff" stroke-width="10"/>` + cloud(1380, 200, 0.3) + cloud(1560, 280, 0.24);
    const hS = mid(0, 0.55), rS = mid(1, 0.66), held = t > hS && t < rS, hard = prog(t, c1 + 0.2, Math.max(1, rS - c1 - 0.4)), rel = prog(t, rS, 1.0);
    const shake = held ? Math.sin(t * 34) * 5 * hard : 0;
    out += g(breathBody(t, { see: 0, eyes: held ? (hard > 0.4 ? 'tight' : 'closed') : 'open', mouth: held ? 'puff' : rel > 0 && rel < 1 ? 'o' : 'smile', red: held ? hard : (1 - rel) * (t > rS ? 1 : 0) }), { x: BX + shake, y: BY, s: BS });
    out += pop(badge('せーの！', { fill: C.accent, size: 64, pad: 46 }), t, c0 + 0.3, 1060, 330, { end: c1 - 0.2 });
    out += pop(badge('いきを とめる', { fill: C.blueUi, size: 48 }), t, hS, 1060, 470, { end: c1 + 1.6 });
    out += pop(badge('くるしい…', { fill: C.redUi, size: 52 }), t, mid(1, 0.25), 1060, 400, { end: rS });
    if (held) for (let i = 0; i < 3; i++) { const f = (t * 0.8 + i / 3) % 1; out += `<path transform="translate(${BX + (i - 1) * 150 * BS + (i === 1 ? 190 : 0) * 0} ${BY - 440 * BS + f * 60 - (i === 1 ? 30 : 0)}) scale(${hard})" d="M 0 -18 C 8 -5 13 2 13 8 A 13 13 0 0 1 -13 8 C -13 2 -8 -5 0 -18 Z" fill="#7cc4ee" opacity="${1 - f}"/>`; }
    if (rel > 0) out += puffs(BX + 30, BY - 212 * BS, rel) + pop(text(0, 0, 'ぷはっ！', { size: 110, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, rS + 0.1, 1080, 420, { end: c3 + 0.2 });
    out += kidShow('B', t, 1640, 850, { s: 0.7, start: -1, n: 0, side: 'left', size: 50 });
    out += g(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre, extra: `stroke="#fdf3dc" stroke-width="18" paint-order="stroke"` }), { x: 1080, y: 440, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">いき</tspan>を ずっと とめて</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">いられないのは、<tspan fill="${C.redUi}">どうして</tspan>？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(breathBody(1, { see: 0, eyes: 'tight', mouth: 'puff', red: 0.8 }), { s: 0.3, y: 60 }) + text(150, -10, '？', { size: 110, w: 900, fill: C.ochre }), t, t0 + 1.8, 930, 750);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const ttl = 'いきを したく させる、いちばん つよい あいずは？';
    out += pop(text(0, 0, ttl, { size: fit(ttl, 1240, 58, 900), w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'からだの なかの さんそが、へる こと'], ['②', 'むねの きんにくが、つかれる こと'], ['③', 'からだに にさんかたんそが、たまる こと']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 50)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += kidShow('S', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1680, y: 330, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 息は、脳のおくの呼吸中枢が自動で動かす。ねているあいだも。大人は1分間に12〜20回
SCENES.push({
  id: 'auto',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 520, BY = 590, BS = 0.85;
    const nk = win(t, c2 - 0.2, c3 - 0.1, 0.6);
    let out = `<rect width="1920" height="1080" fill="${mix(C.paper, '#27324d', nk * 0.9)}"/>`;
    if (nk > 0) out += g(stars(4, 50) + `<path d="M 1500 300 A 90 90 0 1 0 1500 480 A 68 68 0 1 1 1500 300 Z" fill="${C.yellow}"/>`, { o: nk });
    out += topBadge();
    const ph = t * Math.PI / 2, inf = Math.sin(ph), inn = Math.cos(ph) > 0;
    out += g(breathBody(t, { inf, eyes: nk > 0.5 ? 'closed' : 'open', center: prog(t, c0 + 0.5, 0.4), sig: prog(t, mid(0, 0.6), 0.4) }), { x: BX, y: BY, s: BS });
    out += tag(BX + 14, BY - 304 * BS, 1010, 330, 'こきゅうちゅうすう', win(t, c0 + 0.9, c1 - 0.1, 0.3), { col: '#a87400', size: 46 }) + g(ctext(1010, 400, 'のうの おく', { size: 32, w: 900, fill: C.muted }), { o: win(t, c0 + 1.2, c1 - 0.1, 0.3) });
    // すう・はく
    const aO = win(t, c1 + 0.2, c2 - 0.2, 0.3);
    if (aO > 0) {
      const mx = BX + 150, my = BY - 212 * BS;
      out += g((inn ? arrow2(mx + 190, my, mx + 40, my, C.blue, 16) : arrow2(mx + 40, my, mx + 190, my, C.ochre, 16)) + g(badge(inn ? 'すう' : 'はく', { fill: inn ? C.blue : C.ochre, size: 64, pad: 50 }), { x: 1160, y: 470 }), { o: aO });
      out += g(ctext(1160, 580, 'じどうで、すったり はいたり', { size: 40, w: 900, fill: C.muted }), { o: aO });
    }
    if (nk > 0) out += g(text(BX + 170, BY - 400 * BS, 'Z', { size: 64, w: 900, fill: '#cfe0ff' }) + text(BX + 230, BY - 460 * BS, 'z', { size: 52, w: 900, fill: '#cfe0ff' }) + text(BX + 280, BY - 505 * BS, 'z', { size: 40, w: 900, fill: '#cfe0ff' }), { o: nk * (0.6 + 0.4 * Math.sin(t * 3)) });
    // 1分間に 12〜20回
    const rO = prog(t, c3 + 0.3, 0.4);
    if (rO > 0) out += g(card(700, 400) + g(clockIcon(1.3, t), { x: -230, y: -110 }) + text(-150, -108, '1ぷんかんに', { size: 54, w: 900, anchor: 'start' }) + text(0, 20, '12〜20かい', { size: 110, w: 900, fill: C.blueUi }) + text(0, 130, 'くらい', { size: 48, w: 900 }), { x: 1260, y: 540, o: rO, s: lerp(0.94, 1, eo(rO)) });
    out += titleAt('いきは、のうが うごかして いる', t, c0 + 0.2, c1 - 0.1, '#a87400') + titleAt('きに しなくても、じどうで', t, c1 + 0.1, c2 - 0.3, C.blueUi) + titleAt('ねて いる あいだも、ずっと', t, c2 + 0.1, c3 - 0.2, '#5a6ea8') + titleAt('おとなが やすんで いる とき', t, c3 + 0.1, 1e9, C.blueUi);
    return out;
  },
});

// 4. 自分で変えることもできる：話す・歌う・息を止める
SCENES.push({
  id: 'will',
  draw(t) {
    const c0 = cue(0);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += titleAt('いきは、じぶんで かえる ことも できる', t, c0 + 0.2, 1e9, C.accent, 1100, 170, 44);
    { const oB = prog(t, c0 + 0.5, 0.5) * (1 - prog(t, cue(1) - 0.2, 0.4)); if (oB > 0) out += g(breathBody(t, { see: 0 }), { x: 1060, y: 610, s: 0.72, o: oB }); }
    const items = [['はなす', { mouth: 'o' }, text(0, 0, 'あ', { size: 64, w: 900, fill: C.blueUi })], ['うたう', { mouth: 'o', eyes: 'closed' }, text(0, 0, '♪', { size: 84, w: 900, fill: C.redUi })], ['いきを とめる', { mouth: 'puff', eyes: 'tight', red: 0.6 }, '']];
    items.forEach(([s, o, ic], i) => {
      const st = [mid(1, 0.02), mid(1, 0.3), mid(1, 0.58)][i];
      let c = card(820, 196) + `<clipPath id="wc${i}"><rect x="-400" y="-92" width="300" height="184" rx="20"/></clipPath><g clip-path="url(#wc${i})">` + g(breathBody(t, { see: 0, ...o }), { x: -280, y: 150, s: 0.42 }) + `</g>` + g(ic, { x: -140 + 6 * Math.sin(t * 4 + i), y: -40 + 5 * Math.cos(t * 3 + i) });
      c += text(110, 6, s, { size: 62, w: 900 });
      out += pop(c, t, st, 500, 340 + i * 212);
    });
    out += kidShow('S', t, 1560, 850, { s: 0.8, start: cue(2) - 0.8, n: 0, side: 'left' });
    return out;
  },
});

// 5. 血の中を見はるセンサー：脳・首の血管・心臓から出る太い血管
SCENES.push({
  id: 'sensor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 860, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += g(breathBody(t, { inf: Math.sin(t * Math.PI / 2), sens: prog(t, c0 + 0.6, 0.5) }), { x: BX, y: BY, s: BS });
    const P = [[0, -304, 300, 'のう'], [26, -180, 440, 'くびの けっかん'], [38, -40, 590, 'ふとい けっかん']];
    P.forEach(([x, y, by, s], i) => { out += tag(BX + x * BS, BY + y * BS, 330, by, s, prog(t, [mid(1, 0.12), mid(1, 0.38), mid(1, 0.62)][i], 0.3), { col: '#a87400', size: 42 }); });
    out += g(ctext(330, 652, 'しんぞうから でる', { size: 30, w: 900, fill: C.muted }), { o: prog(t, mid(1, 0.7), 0.3) });
    // 右：血の中の 酸素と 二酸化炭素
    const pO = prog(t, c0 + 1.0, 0.5);
    if (pO > 0) {
      let p = card(640, 460) + ctext(0, -176, 'ちの なか', { size: 40, w: 900, fill: BH.bloodDk });
      p += `<rect x="-290" y="-110" width="580" height="170" fill="#fbdcd6"/><rect x="-290" y="-124" width="580" height="18" fill="${BH.bloodDk}"/><rect x="-290" y="56" width="580" height="18" fill="${BH.bloodDk}"/>`;
      for (let i = 0; i < 12; i++) { const x = -270 + ((i * 97 + t * 80) % 540), y = -25 + (rnd(i, 2) - 0.5) * 120; p += dot(x, y, 15, i % 2 ? BH.co2 : BH.o2, Math.min(1, (x + 280) / 30, (280 - x) / 30)); }
      p += `<circle cx="0" cy="-118" r="${26 + 5 * Math.sin(t * 6)}" fill="${BH.sens}" opacity="0.45"/><circle cx="0" cy="-118" r="14" fill="${BH.sens}" stroke="#a87400" stroke-width="4"/>`;
      p += g(dot(-230, 136, 17, BH.o2) + text(-200, 138, 'さんそ', { size: 38, w: 900, anchor: 'start', fill: '#2c6fb0' }) + dot(-20, 136, 17, BH.co2) + text(10, 138, 'にさんかたんそ', { size: 38, w: 900, anchor: 'start', fill: BH.co2Dk }), { o: prog(t, c2 + 0.3, 0.4) });
      out += g(p, { x: 1500, y: 560, o: pO });
    }
    out += titleAt('ちの なかを みはる センサー', t, c0 + 0.2, c2 - 0.1, '#a87400', 1280, 190) + titleAt('さんそと にさんかたんその りょうを かんじとる', t, c2 + 0.1, 1e9, '#a87400', 1280, 190, 38);
    return out;
  },
});

// 6. 二酸化炭素：エネルギーを使うとできる → はくと出ていく。ふえると 息が深く速く、へると ゆっくり浅く
SCENES.push({
  id: 'co2',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 500, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // つぶの数と 息の速さ
    const n0 = 14 * prog(t, c0 + 0.6, cueE(0) - c0 - 0.6), n1 = 9 * prog(t, c1 + 0.3, cueE(1) - c1), up = eio(prog(t, c2 + 0.5, 3.0)), dn = eio(prog(t, c3 + 0.4, 2.6));
    const n = n0 - n1 + 19 * up - 20 * dn;
    const w1 = Math.PI / 2, w2 = Math.PI * 1.1, w3 = Math.PI / 3, a2 = c2 + 1.5, a3 = c3 + 1.2;
    const ph = t < a2 ? w1 * t : t < a3 ? w1 * a2 + w2 * (t - a2) : w1 * a2 + w2 * (a3 - a2) + w3 * (t - a3);
    const amp = 1 + 0.9 * prog(t, a2, 0.6) - 1.4 * prog(t, a3, 0.8);
    out += g(breathBody(t, { inf: Math.sin(ph) * amp, co2: Math.max(0, n), mouth: t > c1 && t < c2 ? 'o' : 'smile', seed: 2 }), { x: BX, y: BY, s: BS });
    // A. できる → はくと出ていく
    const aO = 1 - prog(t, c2 - 0.4, 0.4);
    if (aO > 0) {
      let a = pop(badge('からだが エネルギーを つかう', { fill: C.ochre, size: 40 }), t, c0 + 0.3, 1300, 330) + g(arrow2(1300, 380, 1300, 440, C.ochre, 12), { o: prog(t, mid(0, 0.45), 0.3) });
      a += pop(co2Dot(-220, 0, 20) + g(badge('にさんかたんそが できる', { fill: BH.co2Dk, size: 40 }), { x: 30 }), t, mid(0, 0.5), 1300, 500);
      // はく息といっしょに出ていく つぶ
      const mx = BX + 20, my = BY - 212 * BS;
      for (let i = 0; i < 9; i++) { const st = c1 + 0.3 + i * (cueE(1) - c1) / 9, f = prog(t, st, 1.6); if (f <= 0 || f >= 1) continue; a += co2Dot(mx + f * 420, my - f * 120 + Math.sin(f * 6 + i) * 14, 13, 1 - f * f); }
      a += g(arrow2(mx + 60, my - 30, mx + 250, my - 90, C.ochre, 12), { o: prog(t, c1 + 0.2, 0.3) }) + pop(badge('いきを はくと、そとへ', { fill: C.blueUi, size: 44 }), t, c1 + 0.4, 1300, 660);
      out += g(a, { o: aO });
    }
    // B. メーター
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      const lv = 0.3 + 0.62 * up - 0.75 * dn;
      let b = g(gauge(lv, t, { hot: up - dn }), { x: 1000, y: 740 });
      b += g(arrow2(1100, 640, 1100, 480, C.red, 16), { o: win(t, c2 + 0.5, c3 - 0.1, 0.3) }) + g(arrow2(1100, 480, 1100, 640, C.blue, 16), { o: prog(t, c3 + 0.4, 0.3) });
      b += pop(text(0, -40, 'ふえると…', { size: 44, w: 900, fill: C.muted }) + text(0, 36, 'いきが ふかく、はやく', { size: 56, w: 900, fill: C.red }), t, mid(2, 0.3), 1480, 380, { end: c3 - 0.1 });
      b += pop(badge('いちばん つよい あいず', { fill: C.red, size: 46, pad: 40 }), t, mid(2, 0.7), 1480, 560, { end: c3 - 0.1 });
      b += pop(text(0, -40, 'へると…', { size: 44, w: 900, fill: C.muted }) + text(0, 36, 'いきは ゆっくり、あさく', { size: 54, w: 900, fill: C.blue }), t, mid(3, 0.35), 1480, 440);
      out += g(b, { o: bO });
    }
    out += titleAt('にさんかたんそって、なに？', t, c0 + 0.2, c2 - 0.3, BH.co2Dk) + titleAt('にさんかたんそが ふえると…', t, c2 + 0.1, c3 - 0.1, C.redUi) + titleAt('にさんかたんそが へると…', t, c3 + 0.1, 1e9, C.blueUi);
    return out;
  },
});

// 7. 息を止めると、二酸化炭素がたまる → 合図がどんどん強くなる → ずっとは止めていられない
SCENES.push({
  id: 'why',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 500, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const hS = mid(0, 0.5), rS = mid(3, 0.55), held = t > hS && t < rS, fill = prog(t, c1, cueE(2) - c1), rel = prog(t, rS, 1.2), sg = prog(t, c2 + 0.4, 0.5) * (1 - rel);
    const n = 6 + 36 * fill - 30 * eo(rel);
    const shake = held ? Math.sin(t * 34) * 5 * sg : 0;
    out += g(breathBody(t, { inf: held ? 0.4 : Math.sin(t * Math.PI / 2 * (rel > 0 ? 2 : 1)) * (rel > 0 ? 1.5 : 1), co2: n, eyes: held ? (sg > 0.3 ? 'tight' : 'closed') : 'open', mouth: held ? 'puff' : rel > 0 && rel < 1 ? 'o' : 'smile', red: held ? fill * 0.9 : (1 - rel) * (t > rS ? 0.9 : 0), sens: sg, center: sg, sig: sg, seed: 3 }), { x: BX + shake, y: BY, s: BS });
    out += pop(badge('いきを とめる', { fill: C.blueUi, size: 46 }), t, hS, BX + 340, 380, { end: c1 + 0.3 });
    out += g(g(gauge(0.14 + 0.86 * fill - 0.8 * eo(rel), t, { hot: fill - rel }), { x: 980, y: 740 }), { o: prog(t, c1 - 0.2, 0.4) });
    // 合図が どんどん強くなる
    if (sg > 0) {
      const gr = prog(t, c2 + 0.6, cueE(2) - c2), sz = lerp(0.7, 1.18, gr) * (1 + 0.05 * Math.sin(t * 12));
      for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; out += `<circle cx="${BX}" cy="${BY - 304 * BS}" r="${60 + f * 150}" fill="none" stroke="${BH.sig}" stroke-width="${8 * gr + 3}" opacity="${sg * (1 - f) * 0.8}"/>`; }
      out += g(g(badge('「いきを して！」', { fill: C.red, size: 60, pad: 46 }), { s: sz }), { x: 1500, y: 430, o: sg });
      out += g(ctext(1500, 560, 'あいずが、どんどん つよく', { size: 40, w: 900, fill: C.redUi }), { o: sg * prog(t, mid(2, 0.6), 0.4) });
    }
    if (rel > 0) {
      out += puffs(BX + 30, BY - 212 * BS, rel);
      for (let i = 0; i < 12; i++) { const f = prog(t, rS + i * 0.12, 1.5); if (f > 0 && f < 1) out += co2Dot(BX + 20 + f * 440, BY - 212 * BS - f * 110 + Math.sin(f * 6 + i) * 16, 13, 1 - f * f); }
      out += pop(text(0, 0, 'ぷはっ！', { size: 100, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, rS + 0.1, 1480, 400, { end: cue(4) - 0.2 });
    }
    out += titleAt('いきを とめると、どう なる？', t, c0 + 0.2, c1 - 0.1, C.blueUi) + titleAt('にさんかたんそが、どんどん たまる', t, c1 + 0.1, c2 - 0.1, BH.co2Dk) + titleAt('センサーが きづいて、あいずが つよく なる', t, c2 + 0.1, c3 - 0.1, C.redUi, 1150, 190, 40) + titleAt('だから、ずっとは とめて いられない', t, c3 + 0.1, 1e9, C.accent);
    out += kidShow('K', t, 1660, 850, { s: 0.8, start: cue(4) - 0.7, n: 0, bubble: false, enter: 'pop', act: 'nod' });
    out += talkBubble('K', 1470, 590, 1716, 722);  // しっぽの先は カメレオンの頭
    return out;
  },
});

// 8. 止めている終わりのほうでは、横隔膜が ぴくぴく動きだす（気持ちと関係なく）
SCENES.push({
  id: 'twitch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), BX = 560, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const tw0 = mid(0, 0.55), on = prog(t, tw0, 0.4), burst = Math.max(0, Math.sin(t * 5.2)) > 0.5 ? 1 : 0, jit = on * burst * Math.sin(t * 38) * 9;
    out += g(breathBody(t, { inf: 0.4, co2: 38, eyes: 'tight', mouth: 'puff', red: 0.8, diaHi: prog(t, mid(0, 0.4), 0.4), jit, seed: 3 }), { x: BX, y: BY, s: BS });
    out += tag(BX + 150 * BS, BY + 160 * BS, 1180, 660, 'おうかくまく', prog(t, mid(0, 0.42), 0.3), { col: BH.dia, size: 54 }) + g(ctext(1180, 738, 'いきを すう きんにく', { size: 36, w: 900, fill: C.muted }), { o: prog(t, mid(0, 0.5), 0.3) });
    if (on > 0) out += g(text(0, 0, 'ぴく', { size: 64, w: 900, fill: BH.dia }), { x: 900 + jit, y: 470, o: on, r: -8 }) + g(text(0, 0, 'ぴく', { size: 54, w: 900, fill: BH.dia }), { x: 1020 - jit, y: 550, o: on * prog(t, tw0 + 0.5, 0.3), r: 6 });
    out += pop(card(760, 200) + text(0, -36, 'じぶんの きもちとは かんけい なく', { size: 40, w: 900 }) + text(0, 36, 'うごく', { size: 52, w: 900, fill: BH.dia }), t, c1 + 0.3, 1440, 400);
    out += titleAt('とめて いる おわりの ほうでは…', t, c0 + 0.2, 1e9, C.blueUi);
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
      const CX = 960, CY = 390, NX = -540, s = 'からだに にさんかたんそが、たまる こと';
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1040, 56, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -124, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += flowRow([['いきを とめる', C.blueUi], ['にさんかたんそが たまる', BH.co2Dk], ['センサーが きづく', '#a87400'], ['「いきを して！」', C.red]], t, 960, 640, { start: 2.6, step: 1.0, size: 36, gap: 56 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const home = `<path d="M -26 0 L 0 -24 L 26 0 L 26 24 L -26 24 Z" fill="${C.accent}"/><rect x="-7" y="6" width="14" height="18" fill="#fff"/>`;
      const items = [
        [clockIcon(0.62, t), '1ぷんかんに なんかい いきを する？ かぞえよう', C.ink, cue(1)],
        [home, 'しずかに すわって、おとなと いっしょに', C.accent, mid(1, 0.6)],
        [text(0, 2, '？', { size: 52, w: 900, fill: C.ochre }), 'かけっこの あとは、どう なるかな', C.ink, cue(2)],
        [g(warnIcon, { s: 0.62 }), 'みずの なかで、いきを とめる きょうそうは しない', C.red, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(70, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 150, 330 + i * 120); });
      // 息を数える絵
      const cnt = Math.floor(Math.max(0, t - cue(1) - 0.8) / 4) + 1;
      let p = card(520, 470) + g(breathBody(t, { inf: Math.sin((t - cue(1) - 0.8) * Math.PI / 2) }), { x: -110, y: 60, s: 0.44 });
      p += g(clockIcon(0.9, t), { x: 130, y: -140 }) + text(130, -10, String(cnt), { size: 120, w: 900, fill: C.blueUi }) + text(130, 90, 'かい', { size: 44, w: 900 });
      b += pop(p, t, cue(1) + 0.5, 1560, 540);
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
    out += g(text(0, 0, 'くわしくは サイトの「いきを ずっと とめて いられないのは、どうして？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1030, y: 778, o: prog(t, 2.0, 0.5) });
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
