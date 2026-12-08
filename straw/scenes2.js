// ---------- この動画（ストロー）の道具 ----------
// 色の約束：ジュース＝オレンジ、みず＝みずいろ、くうきの つぶ＝あおい てん、くうきが おす ちから＝あおい やじるし
const ST = {
  juice: '#f59a23', juiceD: '#d2700a', juiceL: '#ffcf8a', water: '#6db8ee', waterD: '#2f86c8', waterL: '#c4e3f8',
  air: '#2f7de1', airD: '#1f57b3', airL: '#d6e6fb', glass: '#e4f1f6', glassD: '#9fc0cf', wall: '#8fa3b0', hollow: '#fbfdfd',
  skin: '#f6d6bd', skinD: '#e6b99b', hair: '#3a2a22', lip: '#e98b86', tongue: '#ee9aa5', cav: '#fdebe4', shirt: '#e0715f',
  table: '#e9c896', tableL: '#f6dfb8', cork: '#c99a5b', corkD: '#a87a3f', stop: '#e8412c',
};
// k 番目の行の、はじめから f（0〜1）のところの秒
const frac = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;

// 点の ならびの 長さ と、はじめ（下）から s px の ところの 点
const plen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
function pat(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s <= d || i === pts.length - 1) { const k = clamp(s / d); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
    s -= d;
  }
}
// ストロー。pts：下（のみものの 中）から 上（くち）への 点。fill：下から どこまで のみものが 入って いるか（px）
function strawTube(pts, { w = 24, fill = 0, col = ST.juice, wall = ST.wall } = {}) {
  const d = 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L '), L = plen(pts);
  let o = `<path d="${d}" fill="none" stroke="${wall}" stroke-width="${w}" stroke-linejoin="round"/>`;
  o += `<path d="${d}" fill="none" stroke="${ST.hollow}" stroke-width="${w - 8}" stroke-linejoin="round"/>`;
  if (fill > 0.5) o += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w - 8}" stroke-linejoin="round" stroke-dasharray="${Math.min(fill, L).toFixed(1)} ${L + 20}"/>`;
  return o;
}
// コップ。x,y：そこの まんなか。w：ふちの はば、h：たかさ、lv：のみものの たかさ（0〜1）。Back → ストロー → Front の じゅんに かく
const cupHalf = (w, k) => w * (0.78 + 0.22 * k) / 2;
function cupBack(x, y, w, h, lv, col = ST.juice, colL = ST.juiceL) {
  const b = cupHalf(w, 0), tp = cupHalf(w, 1), lw = cupHalf(w, lv), ly = y - h * lv;
  return `<path d="M ${x - tp} ${y - h} L ${x + tp} ${y - h} L ${x + b} ${y} L ${x - b} ${y} Z" fill="${ST.glass}" opacity="0.8"/>` +
    `<path d="M ${x - lw} ${ly} L ${x + lw} ${ly} L ${x + b - 5} ${y - 6} L ${x - b + 5} ${y - 6} Z" fill="${col}"/>` +
    `<rect x="${x - lw}" y="${ly - 4}" width="${lw * 2}" height="8" rx="4" fill="${colL}"/>`;
}
function cupFront(x, y, w, h) {
  const b = cupHalf(w, 0), tp = cupHalf(w, 1);
  return `<path d="M ${x - tp} ${y - h} L ${x - b} ${y} L ${x + b} ${y} L ${x + tp} ${y - h}" fill="none" stroke="${ST.glassD}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M ${x - tp + 24} ${y - h + 26} L ${x - b + 22} ${y - h * 0.45}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.75"/>`;
}
// くうきの つぶ
const adot = (x, y, r = 8, o = 0.85) => o <= 0.01 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${ST.air}" opacity="${clamp(o).toFixed(2)}"/>`;
// しかくの 中で ふわふわ うごく つぶ（ますめに ならべて 少し ずらす）
function airBox(x, y, w, h, n, t, seed = 1, { r = 8, o = 0.7, amp = 9, appear = 1 } = {}) {
  const cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols), cw = w / cols, chh = h / rows;
  let out = '';
  for (let i = 0; i < n; i++) {
    const px = x + (i % cols + 0.2 + 0.6 * rnd(i, seed)) * cw + Math.sin(t * (1.2 + rnd(i, seed + 2)) + i) * amp;
    const py = y + (Math.floor(i / cols) + 0.2 + 0.6 * rnd(i, seed + 1)) * chh + Math.cos(t * (1.0 + rnd(i, seed + 3)) + i * 2) * amp;
    out += adot(px, py, r, o * clamp(appear * n - i));
  }
  return out;
}
// おす ちからの やじるし。さきが (x,y)。rot=0 で 下むき
const parrow = (x, y, len = 80, { rot = 0, col = ST.air, w = 16, o = 1 } = {}) => o <= 0.01 ? '' :
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" opacity="${clamp(o).toFixed(2)}"><path d="M 0 ${-len} V ${-w * 1.3}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${-w * 1.45} ${-w * 1.7} L 0 0 L ${w * 1.45} ${-w * 1.7} Z" fill="${col}" stroke="${col}" stroke-width="${w * 0.3}" stroke-linejoin="round"/></g>`;
// しるしと ことばを つなぐ せん
const lead = (x1, y1, x2, y2, o = 1, col = C.ink) => o <= 0 ? '' : `<g opacity="${clamp(o)}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="9" fill="${col}"/></g>`;
// 白い ふだに 入れた ことば
const tag = (str, { size = 44, fill = '#fff', color = C.ink, pad = 30, w = 900 } = {}) => {
  const ww = tw(str, size, w, 0.04) + pad * 2;
  return `<rect x="${-ww / 2}" y="${-size * 0.85}" width="${ww}" height="${size * 1.7}" rx="${size * 0.5}" fill="${fill}" filter="url(#shadow)"/>` + ctext(0, 2, str, { size, w, fill: color });
};

// よこむきの あたま（右むき、おとうと）。まんなかが (0,0)、たかさ 174 くらい。g() で 大きくして 使う。
//   cut=1 で くちの 中が 見える。tongue：した（0=うえに ついて いる、1=さがって いる）
//   Base → ストロー → Lips の じゅんに かく（くちびるが ストローを くわえる）
const HEAD = 'M-40 80L-44 40Q-72 8 -66 -40Q-60 -92 0 -94Q48 -94 54 -52L56 -36Q68 -24 66 -17Q62 -12 54 -12Q61 -9 56 -5L50 -4L50 3Q60 4 56 10Q58 18 53 22Q48 34 34 37L16 40L16 80Z';
function headBase({ cut = 0, tongue = 0 } = {}) {
  let o = `<path d="${HEAD}" fill="${ST.skin}" stroke="${ST.skinD}" stroke-width="1.2" stroke-linejoin="round"/>`;
  o += `<path d="M -84 112 Q -76 70 -44 64 L 18 64 Q 44 70 52 112 Z" fill="${ST.shirt}"/>`;
  o += `<path d="M -68 -26 Q -76 -97 0 -98 Q 50 -97 56 -50 Q 32 -72 4 -68 Q -20 -66 -28 -42 Q -32 -20 -44 -4 Q -60 -6 -68 -26 Z" fill="${ST.hair}"/>`;
  o += `<circle cx="-24" cy="-18" r="10" fill="${ST.skin}" stroke="${ST.skinD}" stroke-width="1.2"/><path d="M -27 -21 Q -21 -20 -23 -13" fill="none" stroke="${ST.skinD}" stroke-width="1.4" stroke-linecap="round"/>`;
  o += `<ellipse cx="40" cy="-42" rx="2.8" ry="3.6" fill="${C.ink}"/><circle cx="40.8" cy="-43.2" r="0.9" fill="#fff"/><path d="M 33 -51 Q 40 -54.5 47 -51" fill="none" stroke="${ST.hair}" stroke-width="1.6" stroke-linecap="round"/>`;
  o += `<circle cx="30" cy="-20" r="8" fill="#f2a99a" opacity="0.6"/>`;
  if (cut) {
    const ty = lerp(-9, 5, tongue);
    o += `<path d="M 50 -10.5 L 10 -10.5 Q 4 -8 4 0 L 4 26 L 38 26 Q 47 16 50 4 Z" fill="${ST.cav}"/>`;
    o += `<path d="M 50 -11 H 10 Q 3.5 -9 3.5 -1 V 26" fill="none" stroke="#d88f8a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `<path d="M 44 3 Q 38 ${ty - 1} 28 ${ty} Q 14 ${ty - 1} 8 ${ty + 3} Q 4.5 ${ty + 6} 4.5 18 L 4.5 27 L 38 27 Q 47 16 44 3 Z" fill="${ST.tongue}" stroke="#d97f8c" stroke-width="0.8" stroke-linejoin="round"/>`;
    o += `<rect x="46.4" y="-10.4" width="3.2" height="5.4" rx="1.1" fill="#fff" stroke="#d8d2c6" stroke-width="0.4"/><rect x="45.9" y="2.2" width="3.2" height="5" rx="1.1" fill="#fff" stroke="#d8d2c6" stroke-width="0.4"/>`;
  }
  return o;
}
// くちびる。gap：ストローの はんぶんの ふとさ（あたまの ものさしで）、open：あいて いる ぐあい
const headLips = (gap = 1.85, open = 0) =>
  `<ellipse cx="55.8" cy="${-0.5 - gap - 2.9 - open * 1.8}" rx="5.2" ry="3.2" fill="${ST.lip}"/><ellipse cx="54.8" cy="${-0.5 + gap + 3.0 + open * 1.8}" rx="5.2" ry="3.3" fill="${ST.lip}"/>`;
// まるい まどに 入れた「のんで いる 子」。(cx,cy)：まどの まんなか。くちの 位置は drinkerMouth で もらう
const DRS = 2.8;
const drinkerMouth = (cx, cy) => [cx + 6 + 50.5 * DRS, cy + 30 - 0.5 * DRS];
function drinkerBack(cx, cy, r = 210) {
  return `<clipPath id="dwin"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fdf6e6" stroke="${C.line}" stroke-width="8"/>` +
    `<g clip-path="url(#dwin)">${g(headBase(), { x: cx + 6, y: cy + 30, s: DRS })}</g>`;
}
const drinkerLips = (cx, cy, w = 24) => `<g clip-path="url(#dwin)">${g(headLips(w / 2 / DRS), { x: cx + 6, y: cy + 30, s: DRS })}</g>`;

// 1. つかみ：ストローで すうと、ジュースが あがって くる
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf1dc"/>`;
    // まど
    out += `<g transform="translate(1580 310)"><rect x="-210" y="-180" width="420" height="360" rx="18" fill="#fff"/>${skyRect('hkw', 0, { x: -190, y: -160, w: 380, h: 320, rx: 8 })}
      <g transform="translate(${-40 + Math.sin(t * 0.3) * 30} 20) scale(0.5)">${cloud(0, 0, 1)}</g><path d="M 0 -160 V 160 M -190 0 H 190" stroke="#fff" stroke-width="14"/></g>`;
    out += `<rect x="0" y="915" width="1920" height="165" fill="#f1dfbd"/>`;
    // おとうとが のむ（つくえの まわりは 30px 上げて、字幕に かからないように）
    let tb = '';
    tb += kidShow('B', t, 430, 960, { s: 0.9, start: -1, n: 1, bubble: false, mouth: 'o', look: [6, 4] });
    // つくえ・コップ・ストロー
    tb += `<rect x="200" y="840" width="960" height="300" rx="26" fill="${ST.table}"/><rect x="200" y="840" width="960" height="26" rx="13" fill="${ST.tableL}"/>`;
    const GX = 800, GY = 840, GW = 200, GH = 240;
    const PTS = [[815, 815], [768, 565], [447, 744]], L = plen(PTS), arm = Math.hypot(47, 250);
    const rise = eio(prog(t, 1.6, 3.2));
    const lv = 0.72 - 0.12 * rise - 0.1 * prog(t, 5.0, 14);
    const s0 = (815 - (GY - GH * lv)) / 250 * arm;
    tb += cupBack(GX, GY, GW, GH, lv) + strawTube(PTS, { fill: Math.max(s0, lerp(s0, L, rise)) }) + cupFront(GX, GY, GW, GH);
    // ジュースが のぼる しるし
    const up = win(t, 1.8, cue(1) - 0.2, 0.4);
    if (up > 0) {
      const yy = 470 - ((t * 60) % 40);
      tb += g(`<path d="M 0 40 V -30 M -26 -4 L 0 -32 L 26 -4" fill="none" stroke="${ST.juiceD}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 880, y: yy + 190, o: up });
      tb += g(text(0, 0, 'チューッ', { size: 50, w: 900, fill: ST.juiceD }), { x: 610, y: 560 + Math.sin(t * 10) * 4, o: up, r: -30 });
    }
    out += g(tb, { y: -30 });
    // おねえちゃんが 見て いる
    const think = t > cue(2) - 0.2;
    out += kidShow('S', t, 1330, 950, { s: 0.76, start: cue(1) - 0.9, n: 0, pose: think ? 'think' : null, look: [-7, 0], side: 'left' });
    // くちが ひっぱって いる？
    const q1 = win(t, cue(2) + 0.2, cueE(3) + 0.5, 0.4);
    if (q1 > 0) {
      out += g(card(600, 124) + text(0, 2, 'くちが ひっぱって いる？', { size: 46, w: 900 }) + `<circle cx="-150" cy="96" r="16" fill="#fff"/><circle cx="-170" cy="134" r="10" fill="#fff"/>`, { x: 640, y: 400 - (1 - eo(prog(t, cue(2) + 0.2, 0.5))) * 30, o: q1 });
      out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), t, cue(3) + 1.0, 1080, 330);
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${ST.air}">ストロー</tspan>で 吸うと、</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${ST.juiceD}">ジュース</tspan>が 上がるの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = cupBack(0, 0, 130, 150, 0.6) + strawTube([[8, -14], [-22, -205]], { w: 20, fill: 150 }) + cupFront(0, 0, 130, 150) +
        `<path d="M 120 -30 V -150 M 92 -122 L 120 -152 L 148 -122" fill="none" stroke="${ST.juiceD}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += pop(ic, t, t0 + 1.8, 920, 850);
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
    const opts = [['①', 'まわりの くうきが おしあげるから'], ['②', 'くちが ひっぱりあげるから'], ['③', 'ストローが すいこむから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 50, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('S', t, 1720, 840, { s: 0.55, start: 0.1, n: 0, bubble: false, pose: 'think', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. くちの なか：くちびるで くわえる → したを さげる → くちの なかが ひろがる → ストローの くうきが へる
SCENES.push({
  id: 'mouth',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 438, HY = 470, HS = 6.5, P = (x, y) => [HX + x * HS, HY + y * HS];
    const lipK = eo(prog(t, cue(0) + 0.5, 0.6)), tg = eio(prog(t, cue(1) + 0.4, 1.4)), mv = eio(prog(t, cue(1) + 0.6, 2.2));
    // まど（くちの あたりを 大きく）
    out += `<clipPath id="mwin"><rect x="100" y="140" width="800" height="700" rx="40"/></clipPath><rect x="100" y="140" width="800" height="700" rx="40" fill="#f1f8fb"/>`;
    out += `<g clip-path="url(#mwin)">${g(headBase({ cut: 1, tongue: tg }), { x: HX, y: HY, s: HS })}</g>`;
    // コップと ストロー
    const CX = 1250, CY = 830, CW = 240, CHH = 240, lv = 0.62, surfY = CY - CHH * lv;
    const PTS = [[1262, 800], [1130, 467], [P(45, 0)[0], 467]], L = plen(PTS), arm = Math.hypot(132, 333);
    const s0 = (800 - surfY) / 333 * arm;
    out += cupBack(CX, CY, CW, CHH, lv) + strawTube(PTS, { fill: s0 }) + cupFront(CX, CY, CW, CHH);
    out += `<g clip-path="url(#mwin)">${g(headLips(12 / HS, 1 - lipK), { x: HX, y: HY, s: HS })}</g>`;
    out += `<rect x="100" y="140" width="800" height="700" rx="40" fill="none" stroke="${C.line}" stroke-width="8"/>`;
    // くうきの つぶ（はじめは ストローに いっぱい → くちの なかへ うつる）
    const top = s => pat(PTS, L - s);  // くちの がわから s px
    const mouth0 = [[44, -8], [41, -6.3], [44, -4.6]], mouth1 = [[42, -7], [37, -1.5], [33, -6.5], [13, -6], [23, -7], [27, -2], [18, 0], [31, 2.5], [21, 3.2]];
    const dO = prog(t, 0.3, 0.5);
    for (let i = 0; i < 14; i++) {
      let x, y;
      const jx = Math.sin(t * (2 + rnd(i, 5)) + i) * 2.5, jy = Math.cos(t * (1.7 + rnd(i, 6)) + i * 2) * 2.5;
      if (i < 3) { const a = P(...mouth0[i]), b = P(...mouth1[i]); x = lerp(a[0], b[0], mv); y = lerp(a[1], b[1], mv); }
      else if (i < 9) {
        const s = 30 + (i - 3) * 55, b = P(...mouth1[i]), ka = clamp(mv / 0.6), kb = clamp((mv - 0.6) / 0.4);
        const a = top(s * (1 - ka)); x = lerp(a[0], b[0], kb); y = lerp(a[1], b[1], kb);
      } else { const a = top(lerp(360 + (i - 9) * 55, 70 + (i - 9) * 118, mv)); x = a[0]; y = a[1]; }
      out += adot(x + jx, y + jy, 6.5, 0.9 * dO);
    }
    // した の 名前と、さがる やじるし
    const [tx, ty] = P(24, 17);
    out += g(text(0, 0, 'した', { size: 44, w: 900, fill: '#a8404c' }), { x: tx, y: ty, o: prog(t, cue(1) - 0.2, 0.4) });
    const ar = win(t, cue(1) + 0.3, cue(1) + 2.6, 0.3);
    [16, 30].forEach((hx, i) => { const [ax, ay] = P(hx, -3 + 9 * tg); out += parrow(ax, ay, 54, { col: C.redUi, w: 12, o: ar }); });
    // くちびる の 名前
    const [lx, ly] = P(58, -9);
    out += lead(lx, ly, 975, 384, prog(t, cue(0) + 0.3, 0.3)) + pop(tag('くちびる', { size: 40, color: '#b3524e' }), t, cue(0) + 0.3, 1050, 380);
    // ことば
    out += pop(badge('① くちびるで ぴったり くわえる', { fill: '#b3524e', size: 42, pad: 34 }), t, cue(0) + 1.0, 1440, 190);
    out += pop(badge('② したを さげる', { fill: C.redUi, size: 42, pad: 34 }), t, cue(1) + 0.3, 1290, 282);
    out += pop(text(0, 0, 'くちの なかが ひろがる', { size: 52, w: 900, fill: C.redUi }), t, frac(1, 0.55), 1510, 372);
    out += pop(badge('③ ストローの くうきが へる', { fill: ST.air, size: 42, pad: 34 }), t, cue(2) + 0.5, 1548, 535);
    // ストローの 中を さす
    out += lead(1160, 532, 1222, 535, prog(t, cue(2) + 0.5, 0.3), ST.air);
    return out;
  },
});

// 4. そとの くうきが ジュースの めんを おす → ストローの 中の ちからが よわく なる → おしこまれる
SCENES.push({
  id: 'push',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const WX = 330, WY = 330, [mx, my] = drinkerMouth(WX, WY);
    const CX = 900, CY = 830, CW = 420, CHH = 380;
    const PTS = [[930, 800], [720, my], [mx, my]], L = plen(PTS), arm = Math.hypot(210, 800 - my);
    const rise = eio(prog(t, cue(3) + 1.0, 3.4));
    const lv = lerp(0.6, 0.5, rise), surfY = CY - CHH * lv;
    const s0 = (800 - surfY) / (800 - my) * arm, fill = Math.max(s0, lerp(s0, L - 4, rise));
    // まわりの くうき
    const ap = prog(t, cue(0) + 0.2, 1.4);
    out += airBox(1170, 150, 690, 660, 20, t, 3, { o: 0.5, appear: ap });
    out += airBox(590, 150, 520, 150, 5, t, 7, { o: 0.5, appear: ap });
    out += drinkerBack(WX, WY);
    out += cupBack(CX, CY, CW, CHH, lv);
    out += airBox(CX - 170, CY - CHH + 16, 340, Math.max(30, surfY - (CY - CHH) - 40), 6, t, 11, { o: 0.75, appear: ap });
    out += strawTube(PTS, { fill });
    // ストローの 中の つぶ（へる）
    const less = eio(prog(t, cue(2) + 0.4, 2.0)), airLen = L - fill;
    for (let i = 0; i < 9; i++) {
      const keep = i % 2 === 1, u = keep ? (Math.floor(i / 2) + 0.5) / 4 : (i + 0.5) / 9;
      const s = lerp((i + 0.5) / 9, keep ? u : u * 0.3, less) * Math.max(0, airLen - 70) + 10;
      const [x, y] = pat(PTS, L - s);
      out += adot(x + Math.sin(t * 3 + i) * 2, y + Math.cos(t * 2.6 + i * 2) * 2, 6.5, 0.9 * ap * (keep ? 1 : 1 - less) * (1 - prog(rise, 0.75, 0.25)));
    }
    // ストローの 中から おす ちから（小さい やじるし）
    const inO = prog(t, cue(1) + 0.9, 0.4) * (1 - prog(t, cue(3) + 0.9, 0.5));
    if (inO > 0) { const [ix, iy] = pat(PTS, fill + 5); out += parrow(ix, iy, lerp(62, 30, less), { rot: -Math.atan2(210, 800 - my) * 180 / Math.PI, w: 7, col: ST.airD, o: inO * lerp(1, 0.55, less) }); }
    out += cupFront(CX, CY, CW, CHH) + drinkerLips(WX, WY);
    // ジュースの めんを おす やじるし
    const pO = prog(t, cue(1) + 0.3, 0.5), amp = 5 + 9 * prog(t, cue(3) + 0.6, 0.5);
    [905, 985, 1062].forEach((x, i) => { out += parrow(x, surfY - 8 + Math.sin(t * 5 + i * 1.3) * amp, 84, { o: pO }); });
    // ことば
    out += pop(badge('くうき', { fill: ST.air, size: 50, pad: 44 }), t, cue(0) + 0.6, 1500, 200);
    out += pop(tag('ジュースの めんを ずっと おして いる', { size: 40, color: ST.airD }), t, cue(1) + 0.6, 1500, 320);
    const n3 = prog(t, cue(2) + 0.6, 0.4);
    const [ax, ay] = pat(PTS, s0 + 34);
    out += lead(ax - 20, ay + 4, 520, 640, n3 * (1 - prog(t, cue(3) + 0.9, 0.5)), ST.airD);
    out += pop(tag('なかから おす ちからが よわい', { size: 38, color: ST.airD, pad: 26 }), t, cue(2) + 0.6, 370, 668);
    out += pop(text(0, 0, 'そとの くうきが おしこむ！', { size: 46, w: 900, fill: ST.air }), t, cue(3) + 1.2, 372, 770);
    out += kidShow('B', t, 1700, 840, { s: 0.62, start: cue(3) + 2.4, n: 0, side: 'left' });
    return out;
  },
});

// 5. くうきには おもさが ある（1センチの しかくに 1キロくらい）
SCENES.push({
  id: 'heavy',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eef5fc"/>` + topBadge();
    out += airBox(60, 240, 1800, 560, 34, t, 4, { o: 0.16, r: 10, appear: prog(t, 0.2, 1.2) });
    out += pop(text(0, 0, 'くうきには おもさが ある', { size: 84, w: 900, fill: ST.airD }), t, cue(0) + 0.2, 960, 180);
    const sq = (x, o) => g(`<rect x="-70" y="0" width="140" height="140" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
      `<path d="M -70 172 H 70 M -70 160 V 184 M 70 160 V 184" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`, { x, y: 620, o }) +
      g(tag('1センチ', { size: 34, pad: 20, color: C.muted }), { x: x + 190, y: 792, o });
    // A：1センチの しかくを、1キロくらいの おもりを のせたような ちからで おす
    const aO = win(t, cue(1) - 0.2, cue(2) - 0.1, 0.4);
    if (aO > 0) {
      let a = sq(560, 1) + sq(1360, 1);
      // ひだり：くうきが おす
      const pk = prog(t, frac(1, 0.2), 0.5);
      a += airBox(450, 330, 220, 150, 8, t, 9, { o: 0.8 * pk });
      [520, 600].forEach((x, i) => { a += parrow(x, 612 + Math.sin(t * 5 + i * 1.6) * 6, 96, { o: pk }); });
      a += pop(badge('くうきが おす', { fill: ST.air, size: 40 }), t, frac(1, 0.2), 560, 280);
      // みぎ：1キロくらいの おもり
      const wk = prog(t, frac(1, 0.42), 0.6), wy = wk < 0.7 ? -360 * (1 - Math.pow(wk / 0.7, 2)) : -Math.sin((wk - 0.7) / 0.3 * Math.PI) * 16;
      if (wk > 0) a += g(`<circle cx="0" cy="-150" r="24" fill="none" stroke="#5b6470" stroke-width="12"/><path d="M -52 -130 H 52 L 80 0 H -80 Z" fill="#6b7480" stroke="#4a525c" stroke-width="5" stroke-linejoin="round"/>` +
        text(0, -58, '1キロ', { size: 46, w: 900, fill: '#fff' }), { x: 1360, y: 617 + wy, o: prog(t, frac(1, 0.42), 0.15) });
      a += pop(badge('おもりを のせる', { fill: '#5b6470', size: 40 }), t, frac(1, 0.42) + 0.5, 1360, 370);
      a += pop(text(0, 0, '＝', { size: 120, w: 900, fill: C.ink }), t, frac(1, 0.68), 960, 640);
      a += pop(text(0, 0, 'おなじ くらいの ちから', { size: 46, w: 900, fill: C.ink }), t, frac(1, 0.68) + 0.2, 960, 520);
      out += g(a, { o: aO });
    }
    // B：いつも みんなを おして いる
    const bO = prog(t, cue(2) - 0.1, 0.5);
    if (bO > 0) {
      let b = '';
      const CXc = 960, CYc = 610;
      [180, 215, 250, 290, 325, 0, 35, 145].forEach((deg, i) => {
        const a = deg * Math.PI / 180, pl = Math.sin(t * 4.5 + i * 0.9) * 8;
        const x = CXc + Math.cos(a) * (340 + pl), y = CYc + Math.sin(a) * (235 + pl * 0.7);
        b += parrow(x, y, 96, { rot: Math.atan2(Math.cos(a), -Math.sin(a)) * 180 / Math.PI, o: prog(t, frac(2, 0.4) + i * 0.08, 0.3) });
      });
      b += g(text(0, 0, 'ふだんは かんじない けれど…', { size: 34, w: 700, fill: C.muted }), { x: 1620, y: 452, o: prog(t, cue(2) + 0.3, 0.4) });
      b += pop(text(0, 0, 'いつも みんなを', { size: 54, w: 900, fill: ST.airD }), t, frac(2, 0.45), 1610, 560);
      b += pop(text(0, 0, 'おして いる', { size: 54, w: 900, fill: ST.airD }), t, frac(2, 0.45) + 0.2, 1610, 640);
      out += g(b, { o: bO });
      out += kidShow('S', t, 850, 842, { s: 0.6, start: cue(2) - 0.1, n: 0, bubble: false });
      out += kidShow('B', t, 1085, 842, { s: 0.6, start: cue(2) + 0.1, n: 1, bubble: false });
    }
    return out;
  },
});

// びん。x,y：そこの まんなか。sy：のみものの めんの 高さ（y）。Back → ストロー → Front の じゅんに かく
const bottlePath = (x, y) => `M ${x - 62} ${y - 370} L ${x - 62} ${y - 330} Q ${x - 62} ${y - 300} ${x - 118} ${y - 286} Q ${x - 190} ${y - 270} ${x - 190} ${y - 220} L ${x - 190} ${y - 36} Q ${x - 190} ${y} ${x - 154} ${y} L ${x + 154} ${y} Q ${x + 190} ${y} ${x + 190} ${y - 36} L ${x + 190} ${y - 220} Q ${x + 190} ${y - 270} ${x + 118} ${y - 286} Q ${x + 62} ${y - 300} ${x + 62} ${y - 330} L ${x + 62} ${y - 370}`;
const bottleBack = (x, y, sy, col = ST.juice, colL = ST.juiceL) => `<path d="${bottlePath(x, y)} Z" fill="${ST.glass}" opacity="0.8"/>` +
  `<path d="M ${x - 186} ${sy} L ${x + 186} ${sy} L ${x + 186} ${y - 36} Q ${x + 186} ${y - 5} ${x + 154} ${y - 5} L ${x - 154} ${y - 5} Q ${x - 186} ${y - 5} ${x - 186} ${y - 36} Z" fill="${col}"/>` +
  `<rect x="${x - 186}" y="${sy - 4}" width="372" height="8" rx="4" fill="${colL}"/>`;
const bottleFront = (x, y) => `<path d="${bottlePath(x, y)}" fill="none" stroke="${ST.glassD}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` +
  `<path d="M ${x - 160} ${y - 200} V ${y - 110}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.75"/>`;

// 6. ふたで ぴったり ふさいだ びん：ほとんど あがって こない
SCENES.push({
  id: 'sealed',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const WX = 330, WY = 330, [mx, my] = drinkerMouth(WX, WY);
    const BX = 900, BY = 830, SY = 660;
    const PTS = [[BX, 800], [BX, my], [mx, my]], s0 = 800 - SY;
    const shut = eo(prog(t, frac(0, 0.42), 0.45)), suck = win(t, cue(1) + 0.2, cue(3) - 0.2, 0.6);
    const fill = s0 + suck * (36 + 20 * Math.sin(t * 5.5));
    // そとの くうき
    const ap = prog(t, cue(3) + 0.2, 1.2);
    out += airBox(1170, 150, 690, 660, 20, t, 3, { o: 0.5, appear: ap }) + airBox(560, 150, 300, 150, 3, t, 7, { o: 0.5, appear: ap });
    out += drinkerBack(WX, WY);
    out += bottleBack(BX, BY, SY) + airBox(BX - 150, 566, 300, 70, 5, t, 13, { o: 0.7, r: 7, amp: 5 });
    out += strawTube(PTS, { fill });
    // ふた（ゴムの せん）
    const top = lerp(376, 432, shut);
    out += `<path d="M ${BX - 76} ${top} L ${BX + 76} ${top} L ${BX + 59} ${top + 56} L ${BX - 59} ${top + 56} Z" fill="${ST.cork}" stroke="${ST.corkD}" stroke-width="5" stroke-linejoin="round"/>`;
    out += bottleFront(BX, BY) + drinkerLips(WX, WY);
    const gy = win(t, frac(0, 0.42) + 0.3, frac(0, 0.42) + 1.6, 0.2);
    if (gy > 0) out += g(`<path d="M -120 0 l -34 -16 M -124 26 l -38 4 M 120 0 l 34 -16 M 124 26 l 38 4" stroke="${ST.corkD}" stroke-width="8" stroke-linecap="round"/>`, { x: BX, y: 440, o: gy });
    out += lead(BX + 70, 450, 1130, 236, prog(t, cue(0) + 0.8, 0.3) * (1 - prog(t, cue(3) - 0.3, 0.4)), ST.corkD) + pop(badge('ふたで ぴったり ふさぐ', { fill: ST.corkD, size: 44, pad: 36 }), t, cue(0) + 0.8, 1440, 210);
    // すう
    if (suck > 0) out += g(text(0, 0, 'チューッ…', { size: 44, w: 900, fill: C.muted }), { x: 690, y: 300 + Math.sin(t * 10) * 3, o: suck });
    out += pop(text(0, 0, 'ほとんど あがらない', { size: 62, w: 900, fill: C.red }), t, frac(1, 0.35), 1440, 322);
    const lo = prog(t, frac(1, 0.35), 0.3) * (1 - prog(t, cue(3) - 0.2, 0.4));
    out += `<path d="M ${BX + 22} ${800 - s0 - 60} h 60" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 14" opacity="${lo}"/>`;
    // そとの くうきは 入れない
    if (ap > 0) {
      const ph = ((t - cue(3)) / 1.5) % 1, d = ph < 0.45 ? eo(ph / 0.45) : 1 - eio((ph - 0.45) / 0.55);
      out += parrow(952, lerp(322, 426, d), 84, { o: ap });
      out += g(cross(0, 0, 0.3), { x: 952, y: 420, o: ap * clamp((d - 0.7) / 0.2) });
    }
    out += pop(tag('そとの くうきが はいれない', { size: 42, color: ST.airD }), t, cue(3) + 0.6, 1440, 425);
    out += pop(tag('ジュースの めんを おせない', { size: 42, color: ST.airD }), t, frac(3, 0.5), 1330, 520);
    out += kidShow('S', t, 1690, 842, { s: 0.58, start: cue(1) + 1.6, n: 0, side: 'left' });
    return out;
  },
});

// 7. よこに あなの あいた ストロー：あなから くうきが 入って、うまく すえない
SCENES.push({
  id: 'hole',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const WX = 330, WY = 330, [mx, my] = drinkerMouth(WX, WY);
    const CX = 900, CY = 830, CW = 420, CHH = 380, lv = 0.6, surfY = CY - CHH * lv;
    const PTS = [[930, 800], [720, my], [mx, my]], L = plen(PTS), arm = Math.hypot(210, 800 - my);
    const s0 = (800 - surfY) / (800 - my) * arm, suck = prog(t, cue(1) + 0.2, 0.6);
    const hs = arm * 0.88, [hx0, hy0] = pat(PTS, hs), nx = (800 - my) / arm, ny = -210 / arm, hx = hx0 + nx * 9, hy = hy0 + ny * 9;
    out += airBox(1170, 150, 690, 500, 15, t, 3, { o: 0.5 }) + airBox(840, 150, 300, 230, 5, t, 7, { o: 0.5 });
    out += drinkerBack(WX, WY) + cupBack(CX, CY, CW, CHH, lv);
    out += strawTube(PTS, { fill: s0 + suck * (16 + 10 * Math.sin(t * 5.5)) });
    // あな
    out += `<ellipse cx="${hx}" cy="${hy}" rx="5" ry="10" transform="rotate(${Math.atan2(210, 800 - my) * 180 / Math.PI} ${hx} ${hy})" fill="${C.ink}"/>`;
    // あなから 入る くうき
    if (suck > 0) for (let i = 0; i < 6; i++) {
      const p = (((t - cue(1)) / 1.5 + i / 6) % 1 + 1) % 1;
      let x, y, o = 1;
      if (p < 0.45) { const k = eio(p / 0.45); x = lerp(hx + 150 + 110 * rnd(i, 1), hx + 4, k); y = lerp(hy - 170 + 260 * rnd(i, 2), hy - 2, k); o = clamp(p / 0.1); }
      else { const k = (p - 0.45) / 0.55; [x, y] = pat(PTS, lerp(hs, L - 8, k)); o = clamp((1 - k) / 0.15); }
      out += adot(x, y, 6.5, 0.95 * o * suck);
    }
    out += cupFront(CX, CY, CW, CHH) + drinkerLips(WX, WY);
    const ho = prog(t, cue(0) + 1.0, 0.3);
    out += g(`<circle r="36" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { x: hx, y: hy, o: ho, s: 1 + 0.08 * Math.sin(t * 5) });
    out += lead(hx + 30, hy - 22, 880, 236, ho, C.ochre) + pop(tag('あな', { size: 46, color: C.ochre }), t, cue(0) + 1.0, 930, 210);
    const qo = win(t, frac(0, 0.6), cue(1) + 0.2, 0.3);
    out += g(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), { x: 1440, y: 300, o: qo, s: lerp(0.8, 1, eo(prog(t, frac(0, 0.6), 0.4))) });
    if (suck > 0) out += g(text(0, 0, 'チューッ…', { size: 44, w: 900, fill: C.muted }), { x: 690, y: 292 + Math.sin(t * 10) * 3, o: suck });
    out += pop(badge('あなから くうきが はいる', { fill: ST.air, size: 44, pad: 36 }), t, cue(1) + 0.6, 1440, 230);
    out += pop(text(0, 0, 'うまく すえない', { size: 64, w: 900, fill: C.red }), t, frac(1, 0.55), 1440, 350);
    out += kidShow('K', t, 1560, 838, { s: 0.8, start: 0.4, n: 0, bubble: false });
    return out;
  },
});

// ストローを もつ 手。(x,y)：ストローの 上の はしの まんなか。cap：1=ゆびで ふさぐ、0=はなす
function strawHand(x, y, cap) {
  const tx = lerp(-66, 8, cap), ty = lerp(-74, -12, cap);
  let o = `<path d="M -46 84 L -800 330" stroke="${ST.skinD}" stroke-width="58" stroke-linecap="round"/><path d="M -46 84 L -800 330" stroke="${ST.skin}" stroke-width="52" stroke-linecap="round"/>`;
  o += `<line x1="-44" y1="58" x2="${tx}" y2="${ty}" stroke="${ST.skinD}" stroke-width="36" stroke-linecap="round"/>`;
  o += `<rect x="-64" y="30" width="108" height="96" rx="34" fill="${ST.skin}" stroke="${ST.skinD}" stroke-width="3"/>`;
  o += `<line x1="-44" y1="58" x2="${tx}" y2="${ty}" stroke="${ST.skin}" stroke-width="30" stroke-linecap="round"/>`;
  o += `<path d="M 42 62 H 12 M 42 88 H 12" stroke="${ST.skinD}" stroke-width="3" stroke-linecap="round"/>`;
  return g(o, { x, y });
}

// 8. ストローの 上を ゆびで ふさぐと、みずは おちない。はなすと おちる
SCENES.push({
  id: 'finger',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const X = 700, CY = 830, CW = 360, CHH = 260, lv = 0.8, surfY = CY - CHH * lv, LEN = 380, COL = 810 - surfY;
    const cap = eo(prog(t, frac(0, 0.42), 0.4)) * (1 - eo(prog(t, cue(2) + 0.7, 0.3)));
    const lift = eio(prog(t, frac(0, 0.72), 1.3)) * 290, bot = 810 - lift, topY = bot - LEN;
    const f1 = frac(2, 0.6), tau = Math.max(0, t - f1), fall = 950 * tau * tau;
    out += cupBack(X, CY, CW, CHH, lv, ST.water, ST.waterL);
    // おちる みず（ストローの 下から 出た ぶん）
    if (fall > 0) {
      const y1 = Math.max(bot, bot - COL + fall), y2 = Math.min(bot + fall, surfY + 4);
      if (y2 > y1) out += `<rect x="${X - 8}" y="${y1}" width="16" height="${y2 - y1}" rx="6" fill="${ST.water}"/>`;
      const sp = prog(tau, 0.32, 0.7);
      if (sp > 0 && sp < 1) for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 6), v = 90 + 40 * rnd(i, 3); out += `<circle cx="${X + Math.cos(a) * v * sp}" cy="${surfY + Math.sin(a) * v * sp + 150 * sp * sp}" r="${7 * (1 - sp)}" fill="${ST.water}"/>`; }
    }
    out += strawTube([[X, bot], [X, topY]], { fill: Math.max(0, COL - fall), col: ST.water });
    out += cupFront(X, CY, CW, CHH);
    out += strawHand(X, topY, cap);
    // ことば
    out += pop(badge('ゆびで ふさぐ', { fill: C.accent, size: 44, pad: 36 }), t, frac(0, 0.42), 1280, 250, { end: cue(2) + 0.6 });
    out += pop(text(0, 0, 'おちない！', { size: 76, w: 900, fill: ST.waterD }), t, cue(1) + 0.3, 1010, 380, { end: cue(2) + 0.6 });
    const upO = prog(t, frac(1, 0.42), 0.4) * (1 - prog(t, f1 + 0.5, 0.4));
    out += parrow(X, bot + 10 - Math.sin(t * 5) * 5, 84, { rot: 180, o: upO });
    out += g(tag('くうきが したから おす', { size: 42, color: ST.airD }), { x: 1180, y: 560, o: upO, s: lerp(0.9, 1, eo(prog(t, frac(1, 0.42), 0.4))) }) + lead(X + 30, bot + 60, 900, 560, upO, ST.airD);
    const dnO = prog(t, cue(2) + 1.0, 0.4);
    out += parrow(X, topY - 6 + Math.sin(t * 5) * 5, 84, { o: dnO });
    out += pop(tag('うえからも おす', { size: 42, color: ST.airD }), t, cue(2) + 1.0, 1000, 120);
    out += pop(badge('ゆびを はなす', { fill: C.accent, size: 44, pad: 36 }), t, cue(2) + 0.7, 1280, 250);
    out += pop(text(0, 0, 'すとん！', { size: 84, w: 900, fill: ST.waterD }), t, f1 + 0.15, 1040, 420);
    return out;
  },
});

// 9. くうきが おす ちからには かぎりが ある（みずが あがるのは 10メートルくらいまで）
SCENES.push({
  id: 'limit',
  draw(t) {
    let out = `<linearGradient id="lmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f7"/><stop offset="1" stop-color="#f1f9fe"/></linearGradient><rect width="1920" height="1080" fill="url(#lmsky)"/>` + topBadge();
    out += cloud(270 + t * 4, 330, 0.7, '#fff', 0.9) + cloud(230 - t * 3, 640, 0.5, '#fff', 0.8);
    out += `<rect x="0" y="832" width="1920" height="260" fill="#a8d59a"/>`;
    const X = 700, Y0 = 820, M = 64, Y10 = Y0 - 10 * M;
    // ものさし
    out += `<path d="M ${X + 70} ${Y0} V ${Y10}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
    for (let m = 0; m <= 10; m++) out += `<path d="M ${X + 70} ${Y0 - m * M} h ${m % 5 === 0 ? 34 : 20}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
    out += text(X + 122, Y0 - 5 * M, '5', { size: 40, w: 900, anchor: 'start' }) + text(X + 122, Y0, '0', { size: 40, w: 900, anchor: 'start' }) + text(X + 122, Y10, '10', { size: 40, w: 900, anchor: 'start' });
    // コップと 長い ストロー
    const rise = eio(prog(t, cue(1) + 0.6, Math.max(2.5, frac(1, 0.72) - cue(1) - 0.6)));
    out += cupBack(X, 832, 150, 64, 0.7, ST.water, ST.waterL);
    out += strawTube([[X, 824], [X, 96]], { w: 22, fill: 28 + (10 * M - 24) * rise, col: ST.water });
    out += cupFront(X, 832, 150, 64);
    out += kidShow('S', t, 540, 832, { s: 0.16, start: 0.3, n: 0, bubble: false });
    // 上の くうきを ぜんぶ ぬく
    const vac = prog(t, cue(1) + 0.3, 0.5);
    out += lead(X + 14, 120, 830, 120, vac, C.muted) + pop(tag('くうきを ぜんぶ ぬいても…', { size: 38, color: C.muted, w: 700 }), t, cue(1) + 0.3, 1100, 118);
    // 10メートルくらいまで
    const st = frac(1, 0.72);
    out += `<path d="M ${X - 70} ${Y10} H ${X + 60}" stroke="${ST.stop}" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 16" opacity="${prog(t, st, 0.3)}"/>`;
    out += pop(badge('10メートルくらいまで', { fill: ST.stop, size: 50, pad: 40 }), t, st, 1260, Y10 + 80);
    // ことば
    out += pop(text(0, 0, 'くうきが おす ちからには', { size: 54, w: 900, fill: ST.airD }), t, cue(0) + 0.2, 1400, 380);
    out += pop(text(0, 0, 'かぎりが ある', { size: 84, w: 900, fill: ST.airD }), t, cue(0) + 0.5, 1400, 480);
    // ひとが すえるのは ずっと ひくい
    const lo = prog(t, cue(2) + 0.3, 0.5);
    out += `<g opacity="${lo}"><path d="M ${X + 250} ${Y10 + 150} V ${lerp(Y10 + 150, 660, eo(prog(t, cue(2) + 0.3, 1.2)))}" stroke="${C.ochre}" stroke-width="14" stroke-linecap="round"/><path d="M ${X + 222} ${lerp(Y10 + 150, 660, eo(prog(t, cue(2) + 0.3, 1.2))) - 4} l 28 34 l 28 -34" fill="none" stroke="${C.ochre}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    out += pop(card(820, 190) + text(0, -40, 'ひとが ふつうに すえるのは', { size: 44, w: 900 }) + text(0, 36, 'もっと ずっと ひくい ところまで', { size: 44, w: 900, fill: C.ochre }), t, cue(2) + 0.6, 1420, 660);
    return out;
  },
});

// 10. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'まわりの くうきが おしあげる', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['くちの なかを ひろげる', C.redUi], ['ストローの くうきが へる', ST.air], ['そとの くうきが おす', ST.airD]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const icCup = g(cupBack(0, 0, 150, 170, 0.62, ST.water, ST.waterL) + strawTube([[10, -16], [-30, -250]], { w: 22, fill: 150, col: ST.water }) + cupFront(0, 0, 150, 170), { y: 52, s: 0.56 });
      const icFin = strawTube([[0, 54], [0, -34]], { w: 18, fill: 56, col: ST.water }) + `<line x1="-44" y1="-26" x2="4" y2="-42" stroke="${ST.skinD}" stroke-width="30" stroke-linecap="round"/><line x1="-44" y1="-26" x2="4" y2="-42" stroke="${ST.skin}" stroke-width="25" stroke-linecap="round"/>`;
      const icWarn = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
      b += pop(icCup + text(110, 2, 'すう ところを よこから おとなに みて もらう', { size: 46, w: 900, anchor: 'start' }), t, cue(1), 230, 340);
      b += pop(icFin + text(110, 2, 'ストローの うえを ゆびで ふさいで もちあげる', { size: 46, w: 900, anchor: 'start' }), t, cue(2), 230, 480);
      b += g(text(0, 0, 'ゆびを はなすと どうなる？ よそうしてから ためそう', { size: 38, w: 900, fill: C.ochre, anchor: 'start' }), { x: 340, y: 554, o: prog(t, cue(3) + 0.2, 0.4) });
      b += pop(icWarn + text(110, -34, 'ためすのは みずで', { size: 46, w: 900, anchor: 'start', fill: C.red }) + text(110, 36, 'くわえたまま あるかない・はしらない', { size: 46, w: 900, anchor: 'start', fill: C.red }), t, cue(4), 230, 700);
      b += pop(`<g transform="scale(-1 1)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1700, 800, { s: 0.8 });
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
    out += g(text(0, 0, 'くわしくは サイトの「ストロー」のページへ ／ 出典は 概要欄に', { size: 33, w: 700, fill: '#d9e6dc' }), { x: 980, y: 799, o: prog(t, 2.0, 0.5) });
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
