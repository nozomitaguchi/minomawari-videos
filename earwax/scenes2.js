
// ---------- みみあか：色と絵の道具 ----------
// 色の約束（サイトの図と同じ）：なんこつの ところ＝うすい はだいろ、ほねの ところ＝クリーム、ひふ＝はだいろ、
// こまく＝あおはいいろ、みみあか＝きいろがかった ちゃいろ（ベタベタは こい ちゃいろ）、あぶらの せん＝きいろ、あせの せんの なかま＝だいだい、インク＝あお
const EW = {
  cart: '#f6dccb', bone: '#f2e9d2', boneDot: '#d9c9a2', skin: '#f3cfb3', skinD: '#e6b08c', skinLn: '#c48d68', air: '#fff8ec',
  hole: '#6b4a3d', hole2: '#4a312a', mid: '#dde9ee', drum: '#7d97ab', drumLt: '#b9c9d6',
  wax: '#d8b25e', waxD: '#a8743d', waxDry: '#ead9a4', waxDryLn: '#c2a765', waxWet: '#9c6a34', waxWetLn: '#6e4720',
  oil: '#ecc94e', oilLn: '#c09a1f', sweat: '#e59a5c', sweatLn: '#b96f33', hair: '#4a3b30', ink: '#2f66c4',
  germ: '#8fbf5e', germLn: '#5c8a34', bug: '#4d4c46', dust: '#aaa49a', room: '#fdf1dd', floor: '#f1dfc2',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// k 番目の 行の、はじめ（a=0）から おわり（a=1）までの あいだの 時刻
const fr = (k, a) => lerp(cue(k), cueE(k), a);
// ギザギザの ふちの ことば（キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff', r = 0 } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * rr).toFixed(1) + ' ' + (Math.sin(a) * h * rr).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o, r });
}
// やじるし（(x1,y1) から (x2,y2) へ）
function arrow(x1, y1, x2, y2, { col = C.ink, w = 8, head = 22, o = 1, dash = '' } = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
  const hx = x2 - c * head, hy = y2 - s * head;
  return `<g opacity="${o}"><line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` +
    `<path d="M ${x2} ${y2} L ${hx - s * head * 0.6} ${hy + c * head * 0.6} L ${hx + s * head * 0.6} ${hy - c * head * 0.6} Z" fill="${col}" stroke="${col}" stroke-width="${w * 0.5}" stroke-linejoin="round"/></g>`;
}
// みみあかの かたまり（まん中が x,y）
const waxLump = (x, y, r = 20, col = EW.wax, ln = EW.waxD, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 20})"><path d="M -20 2 Q -19 -16 -2 -17 Q 16 -19 20 -3 Q 22 13 6 16 Q -14 20 -20 2 Z" fill="${col}" stroke="${ln}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="-6" cy="-7" rx="5" ry="3" fill="#fff" opacity="0.45"/></g>`;
// はがれた ひふ・カサカサの かけら
const flake = (x, y, s = 1, col = EW.waxDry, rot = 0, ln = EW.waxDryLn) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M -15 1 L -2 -9 L 15 -2 L 3 9 Z" fill="${col}" stroke="${ln}" stroke-width="2.5" stroke-linejoin="round"/>`;

// ---------- みみの あなの だんめん（よこから）----------
// ひだり（x=0）が いりぐち、みぎ（x=CW）が こまく。まん中の 高さが y=0。
const CW = 1200, CT = CW / 3;
const wallY = x => 86 - 14 * (x / CW) + 6 * Math.sin(Math.PI * clamp(x / CW));
const wallPts = sgn => Array.from({ length: 21 }, (_, i) => `${i * 60} ${(sgn * wallY(i * 60)).toFixed(1)}`);
const wallPath = sgn => 'M ' + wallPts(sgn).join(' L ');
const LUMEN = 'M ' + wallPts(-1).concat(wallPts(1).reverse()).join(' L ') + ' Z';
const GLANDS = [[70, 'o'], [140, 's'], [215, 'o'], [285, 's'], [350, 'o']];
//   glands: せん（0〜1 で じゅんに 出る）、wax: いりぐちの みみあか（0〜1）、hiCart: いりぐちがわ 3ぶんの1 を 明るく、hiDrum: こまくを 光らせる
function canal(t, { glands = 0, wax = 1, hair = 1, hiCart = 0, hiDrum = 0, th = 250, drops = 0 } = {}) {
  const h0 = wallY(0), h1 = wallY(CW);
  let s = `<rect x="0" y="${-th}" width="${CT}" height="${th * 2}" fill="${EW.cart}"/><rect x="${CT}" y="${-th}" width="${CW - CT}" height="${th * 2}" fill="${EW.bone}"/>`;
  for (let i = 0; i < 70; i++) { const px = CT + 24 + rnd(i, 21) * (CW - CT - 48), py = -th + 16 + rnd(i, 22) * (th * 2 - 32); if (Math.abs(py) > wallY(px) + 26) s += `<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="5" fill="${EW.boneDot}"/>`; }
  s += `<rect x="${CW}" y="${-th}" width="70" height="${th * 2}" fill="${EW.mid}"/>`;
  if (hiCart > 0) s += `<rect x="0" y="${-th}" width="${CT}" height="${th * 2}" fill="#ffe27a" opacity="${0.4 * hiCart}"/>`;
  // みみたぶ（外がわ）
  s += `<path d="M 6 ${-h0 - 8} Q -44 ${-h0 - 26} -112 ${-h0 - 104} Q -158 ${-h0 - 150} -128 ${-h0 - 186} Q -88 ${-h0 - 214} 6 ${-h0 - 160} Z" fill="${EW.skin}" stroke="${EW.skinLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M 6 ${h0 + 8} Q -50 ${h0 + 20} -78 ${h0 + 68} Q -98 ${h0 + 124} -50 ${h0 + 146} Q -10 ${h0 + 152} 6 ${h0 + 116} Z" fill="${EW.skin}" stroke="${EW.skinLn}" stroke-width="6" stroke-linejoin="round"/>`;
  // あなの 中と、かべの ひふ
  s += `<path d="${LUMEN}" fill="${EW.air}"/>`;
  s += `<path d="${wallPath(-1)}" fill="none" stroke="${EW.skinD}" stroke-width="18" stroke-linecap="round"/><path d="${wallPath(1)}" fill="none" stroke="${EW.skinD}" stroke-width="18" stroke-linecap="round"/>`;
  // なんこつ と ほねの さかい
  s += `<path d="M ${CT} ${-th} V ${-wallY(CT) - 14} M ${CT} ${wallY(CT) + 14} V ${th}" stroke="#b3a384" stroke-width="4" stroke-dasharray="10 10"/>`;
  // こまく
  if (hiDrum > 0) s += `<line x1="${CW - 8}" y1="${-h1}" x2="${CW + 8}" y2="${h1}" stroke="#5aa7ea" stroke-width="44" stroke-linecap="round" opacity="${0.5 * hiDrum}" filter="url(#soft)"/>`;
  s += `<line x1="${CW - 8}" y1="${-h1 - 2}" x2="${CW + 8}" y2="${h1 + 2}" stroke="${EW.drum}" stroke-width="14" stroke-linecap="round"/>`;
  // け
  if (hair > 0) for (const hx of [44, 104, 168, 236, 300, 362]) { const y = wallY(hx) - 8; s += `<path d="M ${hx} ${-y} l -14 34 M ${hx + 26} ${y} l -14 -34" stroke="${EW.hair}" stroke-width="4" stroke-linecap="round" opacity="${hair}"/>`; }
  // せん（きいろ＝あぶら、だいだい＝あせの せんの なかま）
  if (glands > 0) GLANDS.forEach(([gx, kind], i) => {
    const k = back(prog(glands * (GLANDS.length + 1.5), i, 1.5)); if (k <= 0.001) return;
    [-1, 1].forEach(sg => {
      const wy = sg * (wallY(gx) + 9), gy = sg * (wallY(gx) + (kind === 'o' ? 78 : 104));
      s += `<line x1="${gx}" y1="${wy}" x2="${gx}" y2="${gy}" stroke="${kind === 'o' ? EW.oilLn : EW.sweatLn}" stroke-width="6" opacity="${clamp(k)}"/>`;
      s += g(kind === 'o' ? `<ellipse rx="23" ry="30" fill="${EW.oil}" stroke="${EW.oilLn}" stroke-width="5"/><ellipse cx="-7" cy="-9" rx="6" ry="9" fill="#fff" opacity="0.5"/>`
        : `<circle r="25" fill="${EW.sweat}" stroke="${EW.sweatLn}" stroke-width="5"/><path d="M -12 2 Q -12 -12 0 -12 Q 12 -12 12 0 Q 12 10 2 10 Q -5 10 -5 3" fill="none" stroke="${EW.sweatLn}" stroke-width="4" stroke-linecap="round"/>`, { x: gx, y: gy, s: Math.max(k, 0.001) });
      if (drops > 0) { const f = (t * 0.55 + i * 0.31 + (sg > 0 ? 0.5 : 0)) % 1; s += `<circle cx="${gx}" cy="${sg * (wallY(gx) - 6 - f * 26)}" r="${7 * (1 - f * 0.4)}" fill="${kind === 'o' ? EW.oil : EW.sweat}" opacity="${drops * (1 - f)}"/>`; }
    });
  });
  if (wax > 0) s += g(waxLump(118, wallY(118) - 30, 24) + waxLump(232, -wallY(232) + 26, 18, EW.wax, EW.waxD, 160) + waxLump(306, wallY(306) - 24, 14), { o: wax });
  s += `<rect x="0" y="${-th}" width="${CW + 70}" height="${th * 2}" fill="none" stroke="${EW.skinLn}" stroke-width="5" opacity="0.6"/>`;
  return s;
}

// ---------- みみ（そとから 見た ところ。かおは みぎむき）と、よこがお ----------
function earFront(wax = 0) {
  let s = `<path d="M -20 -210 Q -150 -215 -160 -70 Q -165 40 -110 120 Q -70 195 0 205 Q 60 208 70 150 Q 72 100 52 72 Q 98 40 92 -20 Q 110 -110 60 -180 Q 30 -212 -20 -210 Z" fill="${EW.skin}" stroke="${EW.skinLn}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<path d="M 34 -150 Q -92 -172 -112 -60 Q -120 32 -72 104" fill="none" stroke="${EW.skinLn}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<ellipse cx="2" cy="12" rx="66" ry="88" fill="${EW.skinD}"/>`;
  s += `<ellipse cx="24" cy="20" rx="38" ry="50" fill="${EW.hole}"/><ellipse cx="32" cy="22" rx="22" ry="32" fill="${EW.hole2}"/>`;
  s += `<path d="M 66 -22 Q 94 16 66 58" fill="${EW.skin}" stroke="${EW.skinLn}" stroke-width="7" stroke-linecap="round"/>`;
  if (wax > 0) {
    const p = i => Math.max(back(prog(wax * 4, i, 1)), 0.001);
    s += g(waxLump(0, 0, 20), { x: -8, y: 54, s: p(0) }) + g(flake(0, 0, 1.5, EW.waxDry, 20), { x: -14, y: 10, s: p(1) }) + g(waxLump(0, 0, 13, EW.wax, EW.waxD, 90), { x: 30, y: 70, s: p(2) }) + g(flake(0, 0, 1.2, EW.waxDry, -30), { x: 6, y: -30, s: p(3) });
  }
  return s;
}
// おとうとの よこがお（みぎむき。あたまの まん中が 0,0、はんけい 220）
function sideHead(t, { towel = true, mouth = 'smile', earWax = 0, chew = 0 } = {}) {
  const blink = [1.9, 5.3, 8.8, 12.6, 16.1, 20.3, 24.7, 29.2, 33.8].some(b => t > b && t < b + 0.14);
  let s = `<rect x="-70" y="150" width="150" height="170" fill="${CH.skinShade}"/>`;
  s += `<path d="M -300 420 Q -290 250 -110 236 L 110 236 Q 270 250 280 420 Z" fill="${CH.shirtB}"/>`;
  if (towel) s += `<path d="M -190 300 Q -160 196 -40 214 L 60 222 Q 170 214 196 300 Q 120 262 20 268 Q -100 262 -190 300 Z" fill="#fffdf6" stroke="#d9d0bd" stroke-width="5" stroke-linejoin="round"/><path d="M -150 268 Q -60 236 40 244 M 60 246 Q 120 244 168 272" stroke="#8fc0dc" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="228" cy="24" r="24" fill="${CH.skin}"/><circle r="220" fill="${CH.skin}"/>`;
  s += `<path d="M -219 30 Q -250 -236 0 -232 Q 160 -232 214 -74 Q 130 -150 40 -142 Q -50 -134 -84 -52 Q -104 20 -150 56 Q -196 70 -219 30 Z" fill="${CH.hairB}"/>`;
  s += `<circle cx="112" cy="72" r="34" fill="${CH.cheek}" opacity="0.7"/>`;
  s += blink ? `<path d="M 122 -8 Q 136 2 150 -8" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>` : `<ellipse cx="138" cy="-10" rx="13" ry="17" fill="${CH.line}"/><circle cx="142" cy="-16" r="5" fill="#fff"/>`;
  const my = 104 + chew * 10;
  s += mouth === 'open' || chew > 0.3 ? `<ellipse cx="176" cy="${my}" rx="16" ry="${10 + chew * 8}" fill="#8e3b33"/>` : `<path d="M 152 98 Q 176 118 198 100" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  s += g(earFront(earWax), { x: -30, y: 22, s: 0.34 });
  return s;
}
// ちいさな かお（まん中が 0,0）
function miniFace(r, hairCol, { baby = false, fill = CH.skin } = {}) {
  const k = r / 60;
  let s = `<g transform="scale(${k})"><circle r="60" fill="${fill}"/>`;
  s += baby ? `<path d="M -12 -56 Q 2 -84 22 -62 Q 6 -66 2 -52 Z" fill="${hairCol}"/>` : `<path d="M -62 6 Q -70 -52 -30 -66 Q 0 -76 34 -66 Q 70 -50 62 6 Q 56 -22 40 -32 Q 0 -46 -40 -32 Q -56 -22 -62 6 Z" fill="${hairCol}"/>`;
  s += `<circle cx="-20" cy="4" r="7" fill="${CH.line}"/><circle cx="20" cy="4" r="7" fill="${CH.line}"/><path d="M -14 26 Q 0 38 14 26" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<circle cx="-36" cy="22" r="9" fill="${CH.cheek}" opacity="0.7"/><circle cx="36" cy="22" r="9" fill="${CH.cheek}" opacity="0.7"/></g>`;
  return s;
}
// めんぼう（さきが 0,0 で ひだりへ のびる）
const swab = (len = 260) => `<rect x="${-len}" y="-6" width="${len}" height="12" rx="6" fill="#cfe3ea" stroke="#9db9c4" stroke-width="3"/><ellipse cx="-4" cy="0" rx="26" ry="17" fill="#fff" stroke="#b9c2c6" stroke-width="4"/>`;

const OPTS = [['①', 'みみの おくから、かぜで とばされて くる'], ['②', 'みみの なかの ひふが、みみあかを のせて そとへ うごく'], ['③', 'いりぐちから、ほこりが はいって くる だけ']];

// 1. つかみ：おふろあがりに 耳を のぞくと、入り口に 耳あか。おくには ない
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${EW.room}"/><rect x="0" y="800" width="1920" height="280" fill="${EW.floor}"/>`;
    for (let i = 0; i < 9; i++) { const f = (t * 0.07 + i * 0.137) % 1, x = 90 + (i * 233) % 760 + Math.sin(t * 0.7 + i) * 26; out += `<circle cx="${x}" cy="${820 - f * 640}" r="${34 + (i % 3) * 14}" fill="#fff" opacity="${0.55 * Math.sin(f * Math.PI)}"/>`; }
    out += topBadge();
    const HX = 360, HY = 470, HS = 0.9;
    out += g(sideHead(t), { x: HX, y: HY, s: HS });
    out += pop(badge('おふろあがり', { fill: C.blueUi, size: 40 }), t, 0.5, 360, 180, { end: cue(2) });
    // ルーペで 耳を 大きく
    const zk = prog(t, fr(0, 0.4), 0.5), IX = 1380, IY = 430, IR = 300;
    const ex = HX - 30 * HS + 6, ey = HY + 22 * HS + 4;
    if (zk > 0) {
      out += `<g opacity="${0.55 * zk}"><line x1="${ex}" y1="${ey - 52}" x2="${IX - 70}" y2="${IY - IR + 12}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="16 14"/><line x1="${ex}" y1="${ey + 52}" x2="${IX - 70}" y2="${IY + IR - 12}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="16 14"/></g>`;
      out += `<circle cx="${ex}" cy="${ey}" r="56" fill="none" stroke="${C.blueUi}" stroke-width="9" opacity="${zk}"/>`;
      const bk = eio(prog(t, cue(2) - 0.3, 0.7));
      let ins = `<circle r="${IR}" fill="${mix(EW.room, '#ffffff', 0.6)}"/><clipPath id="hkc"><circle r="${IR - 6}"/></clipPath><g clip-path="url(#hkc)">`;
      // A：そとから 見た いりぐち
      if (bk < 1) {
        let a = g(earFront(prog(t, cue(1) - 0.1, 0.9)), { s: 1.2, x: -50, y: -24 });
        const lk = prog(t, fr(1, 0.35), 0.4);
        a += g(arrow(80, 160, 6, 78, { col: EW.waxD, w: 8 }) + text(84, 200, 'みみあか', { size: 48, w: 900, fill: EW.waxD, anchor: 'middle' }), { o: lk });
        ins += g(a, { o: 1 - bk });
      }
      // B：よこから 見た あな。おくには ない
      if (bk > 0) {
        let b = g(canal(t, { th: 300 }), { x: -246, y: 20, s: 0.44 });
        b += text(0, -196, 'よこから みると', { size: 36, w: 900, fill: C.muted });
        const dk = prog(t, fr(2, 0.3), 0.5);
        b += g(`<ellipse cx="110" cy="20" rx="160" ry="56" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-dasharray="14 10"/>` + text(110, 112, 'おくには ない', { size: 40, w: 900, fill: C.blueUi }), { o: dk });
        b += g(arrow(-176, -108, -190, 28, { col: EW.waxD, w: 6, head: 16 }) + text(-150, -134, 'みみあか', { size: 36, w: 900, fill: EW.waxD }), { o: prog(t, cue(2) + 0.3, 0.4) });
        ins += g(b, { o: bk });
      }
      ins += `</g><circle r="${IR}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`;
      out += g(ins, { x: IX, y: IY, s: Math.max(back(zk), 0.001), o: zk });
      out += pop(badge('みみの いりぐち', { fill: C.accent, size: 42 }), t, fr(0, 0.75), IX, 782, { end: cue(2) - 0.1 });
      out += pop(badge('おくには たまって いない', { fill: C.blueUi, size: 42 }), t, cue(2) + 0.2, IX, 782);
    }
    // おねえちゃん
    const KX = 840, KS = 0.5, ky = 850 - KID_HEAD.S[0] * KS;
    out += kidShow('S', t, KX, 850, { s: KS, start: cue(2) + 0.4, n: 0, bubble: false });
    out += talkBubble('S', KX, ky - 100, KX, ky - 8);
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(4) + 0.6, 1740, 170);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">みみの なかには、</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${EW.waxD}">みみあか</tspan>が たまるの？</text>`, { x: 960, y: 530, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(earFront(1), { s: 0.62 }) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: 190, y: -60, r: 10 }), t, t0 + 1.8, 940, 820);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'みみあかは、どうして いりぐちに たまる？', { size: 60, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(earFront(1), { s: 0.56 }) + text(120, -110, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1680, 330);
    out += kidShow('B', t, 1740, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1590, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 耳の穴：長さ 2.5センチ、おくに こまく、作る ところは 入り口がわ 3ぶんの1 だけ
SCENES.push({
  id: 'canal',
  draw(t) {
    let out = paperBg() + topBadge();
    const X0 = 330, CY = 470;
    const gl = prog(t, cue(2) + 0.2, fr(2, 0.55) - cue(2));
    out += g(canal(t, { glands: gl, wax: 0.0001 + prog(t, cueE(2) - 0.4, 0.6), hiCart: prog(t, cue(2), 0.5), hiDrum: win(t, cue(1) + 0.2, cueE(1) + 0.6, 0.4) * (0.6 + 0.4 * Math.sin(t * 6)), drops: prog(t, fr(2, 0.6), 0.5) }), { x: X0, y: CY });
    out += g(text(296, CY, 'いりぐち', { size: 44, w: 900, anchor: 'end' }), { o: prog(t, 0.5, 0.4) });
    // 長さ
    const dk = prog(t, cue(0) + 0.5, 0.6), dx = lerp(X0, X0 + CW, eo(dk));
    if (dk > 0) {
      out += `<g opacity="${prog(t, cue(0) + 0.5, 0.2)}"><path d="M ${X0} 150 V 200 M ${X0} 175 H ${dx} M ${dx} 150 V 200" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
      out += pop(badge('おとなで やく 2.5センチ', { fill: C.ink, size: 44 }), t, cue(0) + 1.2, X0 + CW * 0.68, 150);
    }
    // こまく
    const mk = prog(t, cue(1) + 0.4, 0.4);
    out += g(arrow(1690, 330, X0 + CW + 26, CY - 60, { col: EW.drum, w: 8 }) + text(1700, 290, 'こまく', { size: 54, w: 900, fill: '#56728a' }) + g(text(1700, 232, 'うすい まく', { size: 34, w: 700, fill: C.muted }), { o: prog(t, fr(1, 0.6), 0.4) }), { o: mk });
    // 作る ところ
    const bk = prog(t, fr(2, 0.35), 0.5);
    if (bk > 0) {
      const y = 752;
      out += `<g opacity="${bk}"><path d="M ${X0} ${y - 20} V ${y} H ${X0 + CT} V ${y - 20}" stroke="${EW.oilLn}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      out += pop(badge('みみあかを つくる ところ', { fill: EW.oilLn, size: 40 }), t, fr(2, 0.4), X0 + CT / 2 + 30, y + 52);
      out += `<line x1="${X0}" y1="175" x2="${lerp(X0, X0 + CT, eo(prog(t, fr(2, 0.66), 0.5)))}" y2="175" stroke="${C.red}" stroke-width="13" stroke-linecap="round" opacity="${prog(t, fr(2, 0.66), 0.2)}"/>`;
      out += pop(badge('3ぶんの1', { fill: C.red, size: 44 }), t, fr(2, 0.7), X0 + CT / 2, 138);
      out += g(`<path d="M ${X0 + CT + 10} ${y - 20} V ${y} H ${X0 + CW} V ${y - 20}" stroke="${C.muted}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="14 12"/>` + text(X0 + CT + (CW - CT) / 2, y + 52, 'おくには ない', { size: 42, w: 900, fill: C.muted }), { o: prog(t, fr(2, 0.85), 0.4) });
    }
    return out;
  },
});

// 4. 耳あかの レシピ：あぶら ＋ ふるい ひふ ＋ ほこり ＝ みみあか。いちばん 多いのは ふるい ひふ
SCENES.push({
  id: 'mix',
  draw(t) {
    let out = paperBg() + topBadge();
    const Y = 350, XS = [290, 680, 1070], LX = 1570;
    const pics = [
      () => [[-40, -10, 26], [30, -40, 20], [20, 30, 30], [-20, 50, 14]].map(([x, y, r], i) => `<path transform="translate(${x} ${y + Math.sin(t * 2 + i) * 3}) scale(${r / 20})" d="M 0 -26 Q 18 0 18 8 A 18 18 0 1 1 -18 8 Q -18 0 0 -26 Z" fill="${EW.oil}" stroke="${EW.oilLn}" stroke-width="4"/><ellipse cx="${x - r * 0.3}" cy="${y + r * 0.3 + Math.sin(t * 2 + i) * 3}" rx="${r * 0.2}" ry="${r * 0.3}" fill="#fff" opacity="0.6"/>`).join(''),
      () => [[-46, -24, 1.7, 10], [34, -36, 1.4, -30], [-8, 22, 2.0, 40], [48, 34, 1.3, 80], [-52, 46, 1.2, -60]].map(([x, y, s, r], i) => flake(x, y + Math.sin(t * 1.6 + i * 2) * 3, s, EW.skin, r + Math.sin(t + i) * 6, EW.skinLn)).join(''),
      () => Array.from({ length: 16 }, (_, i) => `<circle cx="${(rnd(i, 31) - 0.5) * 150}" cy="${(rnd(i, 32) - 0.5) * 110 + Math.sin(t * 1.3 + i) * 4}" r="${5 + rnd(i, 33) * 8}" fill="${EW.dust}" opacity="${0.6 + rnd(i, 34) * 0.4}"/>`).join(''),
    ];
    const names = ['あぶら', 'ふるい ひふ', 'ほこり'], st = [fr(0, 0.12), fr(0, 0.42), fr(0, 0.72)];
    XS.forEach((x, i) => {
      out += pop(card(330, 330) + g(pics[i](), { y: -34, s: 1.3 }) + text(0, 118, names[i], { size: 50, w: 900 }), t, st[i], x, Y);
      if (i) out += pop(text(0, 0, '＋', { size: 80, w: 900, fill: C.muted }), t, st[i] - 0.1, (XS[i - 1] + x) / 2, Y);
    });
    // まざって みみあかに
    const mk = prog(t, cue(1) - 0.5, 1.2);
    if (mk > 0) {
      for (let i = 0; i < 18; i++) {
        const src = i % 3, f = clamp((t - (cue(1) - 0.5) - i * 0.05) / 0.9); if (f <= 0 || f >= 1) continue;
        const x = lerp(XS[src], LX, eio(f)), y = Y - 30 - Math.sin(f * Math.PI) * (60 + (i % 5) * 22);
        out += src === 0 ? `<circle cx="${x}" cy="${y}" r="10" fill="${EW.oil}"/>` : src === 1 ? flake(x, y, 0.9, EW.skin, i * 40, EW.skinLn) : `<circle cx="${x}" cy="${y}" r="7" fill="${EW.dust}"/>`;
      }
      out += pop(text(0, 0, '＝', { size: 80, w: 900, fill: C.muted }), t, cue(1) - 0.3, (XS[2] + LX) / 2 + 5, Y);
      out += pop(`<rect x="-185" y="-185" width="370" height="370" rx="36" fill="#fff" filter="url(#shadow)"/><rect x="-185" y="-185" width="370" height="370" rx="36" fill="none" stroke="${EW.waxD}" stroke-width="8"/>` + waxLump(0, -34, 88) + text(0, 122, 'みみあか', { size: 58, w: 900, fill: EW.waxD }), t, cue(1) + 0.2, LX, Y);
    }
    // 10の うち 6くらいは ふるい ひふ
    const bk = prog(t, cue(2) - 0.2, 0.4);
    if (bk > 0) {
      const BW = 116, BX = 960 - BW * 5, BY = 650;
      for (let i = 0; i < 10; i++) out += pop(`<rect x="${-BW / 2 + 5}" y="-42" width="${BW - 10}" height="84" rx="14" fill="${i < 6 ? EW.skin : EW.oil}" stroke="${i < 6 ? EW.skinLn : EW.oilLn}" stroke-width="5"/>` + (i < 6 ? flake(0, 0, 1.3, '#fbe6d6', 15, EW.skinLn) : ''), t, cue(2) + i * 0.09, BX + BW * (i + 0.5), BY, { d: 0.35 });
      out += g(`<path d="M ${BX + 6} ${BY + 58} V ${BY + 76} H ${BX + BW * 6 - 6} V ${BY + 58}" stroke="${EW.skinLn}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + text(BX + BW * 3, BY + 122, 'ふるい ひふ（10の うち 6くらい）', { size: 44, w: 900, fill: '#a56a46' }), { o: prog(t, cue(2) + 1.1, 0.4) });
      out += g(`<path d="M ${BX + BW * 6 + 6} ${BY + 58} V ${BY + 76} H ${BX + BW * 10 - 6} V ${BY + 58}" stroke="${EW.oilLn}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + text(BX + BW * 8, BY + 122, 'あぶら など', { size: 40, w: 900, fill: EW.oilLn }), { o: prog(t, cue(2) + 1.7, 0.4) });
    }
    return out;
  },
});

// 5. こまくに つけた インクの 点が、外へ 外へ 動く
SCENES.push({
  id: 'ink',
  draw(t) {
    let out = paperBg() + topBadge();
    const X0 = 215, CY = 440, S = 0.8, FX = 1530, FY = 440, FR = 250;
    const lx = x => X0 + x * S, ly = y => CY + y * S;
    // 点の 動き：① こまくの まん中から ふちへ（しょうめんの 絵）→ ② あなの かべを いりぐちへ（よこからの 絵）
    const T1 = cue(1) + 0.2, T2 = fr(1, 0.62), T3 = cue(3) + (cueE(3) - cue(3)) * 0.85;
    const p1 = eio(prog(t, T1, T2 - T1)), p2 = prog(t, T2, T3 - T2);
    const dotOn = prog(t, fr(0, 0.6), 0.25);
    out += g(canal(t, { th: 215, wax: 1 }), { x: X0, y: CY, s: S });
    out += g(text(lx(-36), ly(0), 'いりぐち', { size: 36, w: 900, anchor: 'end' }) + text(lx(CW), ly(-250), 'こまく', { size: 38, w: 900, fill: '#56728a' }), { o: prog(t, 0.4, 0.4) });
    // こまくを しょうめんから
    out += `<g opacity="0.5"><line x1="${lx(CW)}" y1="${ly(-wallY(CW))}" x2="${FX - 70}" y2="${FY - FR + 14}" stroke="${EW.drum}" stroke-width="5" stroke-dasharray="14 12"/><line x1="${lx(CW)}" y1="${ly(wallY(CW))}" x2="${FX - 70}" y2="${FY + FR - 14}" stroke="${EW.drum}" stroke-width="5" stroke-dasharray="14 12"/></g>`;
    let f = `<circle r="${FR}" fill="${EW.drumLt}" stroke="${EW.drum}" stroke-width="16"/><circle r="${FR - 40}" fill="#fff" opacity="0.14"/><ellipse cx="-70" cy="-90" rx="60" ry="34" fill="#fff" opacity="0.3" transform="rotate(-30 -70 -90)"/>`;
    const spk = prog(t, cue(1) + 0.2, 0.6);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; f += `<line x1="${Math.cos(a) * 26}" y1="${Math.sin(a) * 26}" x2="${Math.cos(a) * (FR - 24)}" y2="${Math.sin(a) * (FR - 24)}" stroke="#fff" stroke-width="5" stroke-dasharray="4 16" stroke-dashoffset="${-t * 22}" opacity="${0.75 * spk}"/>`; }
    f += `<circle r="12" fill="${EW.drum}"/>`;
    // インクの 点（3つ。スポークのように ひろがる）
    const DA = [Math.PI * 0.72, -Math.PI * 0.2, Math.PI * 1.32];
    if (dotOn > 0) DA.forEach((a, i) => {
      const r = lerp(34, FR - 16, i === 0 ? p1 : p1 * 0.86), x = Math.cos(a) * r, y = Math.sin(a) * r;
      f += `<line x1="${Math.cos(a) * 34}" y1="${Math.sin(a) * 34}" x2="${x}" y2="${y}" stroke="${EW.ink}" stroke-width="7" stroke-linecap="round" opacity="0.3"/>`;
      f += g(`<circle r="20" fill="${EW.ink}"/><circle cx="-6" cy="-6" r="6" fill="#fff" opacity="0.5"/>`, { x, y, s: Math.max(back(dotOn), 0.001) });
    });
    // ふで
    const pk = win(t, fr(0, 0.3), fr(0, 0.95), 0.3), pd = eo(prog(t, fr(0, 0.3), fr(0, 0.6) - fr(0, 0.3)));
    if (pk > 0) f += g(`<g transform="rotate(-38)"><rect x="-10" y="-250" width="20" height="200" rx="8" fill="${C.ochre}"/><rect x="-12" y="-70" width="24" height="34" fill="#b9b9b9"/><path d="M -12 -36 Q 0 4 0 4 Q 0 4 12 -36 Z" fill="${EW.ink}"/></g>`, { x: Math.cos(DA[0]) * 34 + 2 + (1 - pd) * 90, y: Math.sin(DA[0]) * 34 - 2 - (1 - pd) * 110, o: pk });
    out += g(f, { x: FX, y: FY });
    out += pop(badge('こまくを しょうめんから', { fill: '#56728a', size: 38 }), t, 0.5, FX, 130);
    out += g(text(FX + 6, FY + 62, 'まんなか', { size: 32, w: 900, fill: '#3f5568' }), { o: win(t, 0.8, cue(1), 0.4) });
    out += pop(badge('インクの てん', { fill: EW.ink, size: 38 }), t, fr(0, 0.7), FX - 190, FY + FR + 50, { end: cue(1) + 0.4 });
    // よこからの 絵の 点
    if (dotOn > 0) {
      let px, py;
      if (p2 <= 0) { px = CW - 14 + p1 * 4; py = p1 * (wallY(CW) - 16); }
      else { const xx = lerp(CW - 16, 150, p2); px = xx; py = wallY(xx) - 16; }
      const trail = p2 > 0 ? `<path d="M ${lx(CW - 16)} ${ly(wallY(CW) - 16)} ${Array.from({ length: 21 }, (_, i) => { const xx = lerp(CW - 16, px, i / 20); return `L ${lx(xx).toFixed(1)} ${ly(wallY(xx) - 16).toFixed(1)}`; }).join(' ')}" fill="none" stroke="${EW.ink}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 14" opacity="0.6"/>` : '';
      out += trail + g(`<circle r="15" fill="${EW.ink}"/><circle cx="-5" cy="-5" r="5" fill="#fff" opacity="0.5"/>`, { x: lx(px), y: ly(py), s: Math.max(back(dotOn), 0.001) });
    }
    // かべの ひふが 外へ（やじるし）
    const ak = prog(t, cue(3) + 0.3, 0.5);
    if (ak > 0) for (let i = 0; i < 5; i++) {
      const xx = 1100 - i * 215 - ((t * 60) % 215), o = ak * clamp((xx - 40) / 120) * clamp((1150 - xx) / 120);
      if (xx < 60) continue;
      out += arrow(lx(xx + 70), ly(-wallY(xx) + 40), lx(xx - 30), ly(-wallY(xx) + 40), { col: C.redUi, w: 7, head: 18, o }) + arrow(lx(xx + 70), ly(wallY(xx) - 46), lx(xx - 30), ly(wallY(xx) - 46), { col: C.redUi, w: 7, head: 18, o });
    }
    out += pop(badge('そとへ そとへ', { fill: C.redUi, size: 46 }), t, cue(3) + 0.8, lx(560), ly(215) + 56);
    // 日が たつ（おひさまと 月が かわりばんこ）
    const ck = prog(t, T2 - 0.2, 0.4);
    if (ck > 0) {
      const ph = (t - T2) * 1.6, day = Math.sin(ph) > 0;
      let c = card(640, 120) + `<circle cx="-255" cy="0" r="38" fill="${day ? '#ffe9a8' : C.night2}"/>` + (day ? `<circle cx="-255" cy="0" r="20" fill="${C.yellow}"/>` : `<path transform="translate(-255 0) scale(0.42)" d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="${C.yellow}"/>`);
      c += text(-196, 2, 'なんにちも かけて ゆっくり', { size: 36, w: 900, anchor: 'start' });
      out += g(c, { x: 1380, y: 778, o: ck });
    }
    // おとうと
    const KX = 250, KS = 0.5, fy = 850 - KID_HEAD.B[2] * KS, bw = tw('てんが うごいた！', 44, 700, 0.04) + 70;
    out += kidShow('B', t, KX, 850, { s: KS, start: cue(1) + 0.6, n: 0, bubble: false });
    out += talkBubble('B', KX + 92 + bw / 2, fy - 6, KX + 44, fy);
    return out;
  },
});

// 6. ふつうの ひふは 上へ、耳の 穴の ひふは 外へ（ベルトコンベア）。はやさは つめと 同じ くらい
function skinUp(t) {
  // ふつうの ひふ：下で 生まれて、上へ 動いて、はがれる
  let s = `<rect x="-270" y="-30" width="540" height="170" rx="10" fill="#f7e2d2"/><rect x="-270" y="96" width="540" height="44" fill="#e79f86"/>`;
  const RH = 42, ph = (t * 0.45) % 1;
  for (let j = -1; j < 4; j++) for (let i = 0; i < 7; i++) {
    const y = 72 - (j + ph) * RH, lvl = clamp((j + ph) / 3.2), x = -231 + i * 77 + (j % 2 ? 0 : 38) - (j % 2 ? 0 : 38) * 0;
    const o = j === -1 ? ph : 1;
    s += `<rect x="${x - 34 + (((j % 2) + 2) % 2) * 18}" y="${y - 17 + lvl * 4}" width="68" height="${34 - lvl * 12}" rx="${14 - lvl * 6}" fill="${mix('#f0a98c', '#fbeadc', lvl)}" stroke="${EW.skinLn}" stroke-width="3" opacity="${o}"/>`;
  }
  // はがれて 落ちる
  for (let i = 0; i < 7; i++) { const f = (t * 0.45 + i * 0.143) % 1; s += flake(-220 + i * 74 + Math.sin(f * 5 + i) * 16, -44 - f * 110, 1.2, '#fbeadc', f * 200 + i * 50, EW.skinLn).replace('<path', `<path opacity="${1 - f}"`); }
  s += arrow(-330, 110, -330, -90, { col: C.redUi, w: 10, head: 26 }) + text(-330, -124, 'うえへ', { size: 38, w: 900, fill: C.redUi });
  return s;
}
function beltPic(t, off, { W = 560 } = {}) {
  // ひふの ベルトコンベア：みぎ（こまく）から ひだり（いりぐち）へ
  let s = `<rect x="${-W / 2}" y="0" width="${W}" height="64" rx="32" fill="${EW.skin}" stroke="${EW.skinLn}" stroke-width="6"/>`;
  [-W / 2 + 32, 0, W / 2 - 32].forEach(x => { s += `<g transform="translate(${x} 32) rotate(${-off / 22 * 57.3})"><circle r="19" fill="#bfa890" stroke="#8f7a66" stroke-width="4"/><path d="M -19 0 H 19 M 0 -19 V 19" stroke="#8f7a66" stroke-width="4"/></g>`; });
  const top = W - 64;
  for (let i = 0; i < 9; i++) { const x = top / 2 - ((off + i * top / 9) % top); s += `<line x1="${x}" y1="5" x2="${x}" y2="15" stroke="${EW.skinLn}" stroke-width="5" stroke-linecap="round"/>`; }
  // のって いる もの
  for (let i = 0; i < 5; i++) {
    const u = ((off + i * top / 5) % top), x = top / 2 - u, edge = clamp((top - u) / 40), fall = clamp((u - (top - 6)) / 6);
    const o = clamp(u / 50);
    if (i % 2 === 0) s += g(waxLump(0, 0, 20 + (i % 3) * 3, EW.wax, EW.waxD, i * 40), { x, y: -19 + (1 - edge) * 30, o: o * edge });
    else s += g(flake(0, 0, 1.5, '#fbeadc', i * 30, EW.skinLn), { x, y: -9 + (1 - edge) * 30, o: o * edge });
  }
  s += `<rect x="${W / 2 + 6}" y="-80" width="16" height="170" rx="8" fill="${EW.drum}"/>`;
  return s;
}
function nailPic(k) {
  // ゆびさきを 上から。つめが 1ミリ のびる（大きく して 見せる）
  const up = k * 44;
  let s = `<path d="M -84 170 V -40 Q -84 -130 0 -130 Q 84 -130 84 -40 V 170 Z" fill="${CH.skin}" stroke="${EW.skinLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M -58 60 V ${-62 - up} Q -58 ${-112 - up} 0 ${-112 - up} Q 58 ${-112 - up} 58 ${-62 - up} V 60 Q 0 78 -58 60 Z" fill="#f9d2cc" stroke="#d79b93" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M -58 ${-62 - up} Q -58 ${-112 - up} 0 ${-112 - up} Q 58 ${-112 - up} 58 ${-62 - up} Q 0 ${-84} -58 ${-62 - up} Z" fill="#fff" stroke="#d79b93" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M -36 44 Q 0 28 36 44" fill="none" stroke="#fff" stroke-width="6" opacity="0.7" stroke-linecap="round"/>`;
  return s;
}
SCENES.push({
  id: 'belt',
  draw(t) {
    let out = paperBg() + topBadge();
    const LX = 500, RX = 1420, CY2 = 410, CWd = 780, CHt = 450;
    const cK = eio(prog(t, cue(3) - 0.4, 0.7));   // はやさの 話に かわる
    // ひだり：ふつうの ひふ → つめ
    let L = card(CWd, CHt);
    if (cK < 1) L += g(text(0, -178, 'ふつうの ひふ', { size: 48, w: 900 }) + g(skinUp(t), { x: 30, y: 10 }) + g(text(30, 186, 'ふるく なると、うえへ うごいて はがれる', { size: 32, w: 900, fill: C.muted }), { o: prog(t, fr(0, 0.5), 0.4) }), { o: 1 - cK });
    if (cK > 0) {
      const nk = eio(prog(t, cue(3) + 0.8, fr(3, 0.9) - cue(3) - 0.8));
      let n = text(0, -178, 'つめ', { size: 48, w: 900 }) + g(nailPic(nk), { x: -120, y: 30 });
      // 1しゅうかん（7つの 点）と 1ミリ
      for (let i = 0; i < 7; i++) n += `<circle cx="${40 + i * 40}" cy="-56" r="14" fill="${nk * 7 > i + 0.5 ? C.accent : '#e3ddd0'}"/>`;
      n += text(160, -112, '1しゅうかんで', { size: 38, w: 900 });
      n += `<path d="M -22 ${-82} H 6 M -22 ${-82 - 44} H 6 M -8 ${-82} V ${-82 - 44}" stroke="${C.redUi}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${prog(nk, 0.9, 0.1)}"/>`;
      n += g(text(160, 40, 'やく 1ミリ', { size: 64, w: 900, fill: C.redUi }) + text(160, 104, '（おおきく して みた ところ）', { size: 26, w: 700, fill: C.muted }), { o: prog(nk, 0.85, 0.15) });
      L += g(n, { o: cK });
    }
    out += pop(L, t, 0.3, LX, CY2);
    // みぎ：耳の 穴の ひふ
    const bO = prog(t, cue(1) - 0.3, 0.4);
    if (bO > 0) {
      const tb = cue(1) - 0.3, tc = cue(3) - 0.2, v1 = 95, v2 = 16;
      const off = 2000 + v1 * (Math.min(t, tc) - tb) + v2 * Math.max(0, t - tc);
      let R = card(CWd, CHt) + text(0, -178, 'みみの あなの ひふ', { size: 48, w: 900 });
      R += g(beltPic(t, off), { x: -12, y: 26, s: 1.2 });
      R += text(-300, -58, 'いりぐち', { size: 34, w: 900 }) + text(318, -100, 'こまく', { size: 34, w: 900, fill: '#56728a' });
      R += g(arrow(170, -84, -170, -84, { col: C.redUi, w: 10, head: 26 }) + text(0, -118, 'そとへ', { size: 40, w: 900, fill: C.redUi }), { o: prog(t, cue(1) + 0.8, 0.4) });
      R += g(text(0, 186, 'みみあかと ふるい ひふを のせて はこぶ', { size: 32, w: 900, fill: C.muted }), { o: win(t, cue(2) + 0.3, cue(3) - 0.5, 0.4) });
      R += g(text(0, 186, 'つめと おなじ くらい、とても ゆっくり', { size: 34, w: 900, fill: C.redUi }), { o: prog(t, cue(3) + 0.4, 0.4) });
      out += g(pop(R, t, cue(1) - 0.3, 0, 0), { x: RX, y: CY2 });
    }
    out += pop(text(0, 0, '＝', { size: 90, w: 900, fill: C.redUi }), t, fr(3, 0.3), 960, CY2 - 20);
    // おねえちゃん
    const KX = 800, KS = 0.44, KY = 836, fy = KY - KID_HEAD.S[2] * KS, bw = tw('つめと おなじ はやさ！', 44, 700, 0.04) + 70;
    out += kidShow('S', t, KX, KY, { s: KS, start: cue(3) + 1.0, n: 0, bubble: false });
    out += talkBubble('S', KX + 90 + bw / 2, fy + 20, KX + 40, fy + 6);
    return out;
  },
});

// 7. 入り口で かわいて ぽろっ。耳あかの 役目（ばいきん・カビ、にがくて 虫が 入れない）
function germ(x, y, r, t, i, o = 1) {
  let d = ''; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, rr = r * (k % 2 ? 0.82 : 1.12); d += (k ? ' L ' : 'M ') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1); }
  return `<g transform="translate(${x} ${y}) rotate(${Math.sin(t * 2 + i) * 12})" opacity="${o}"><path d="${d} Z" fill="${EW.germ}" stroke="${EW.germLn}" stroke-width="4" stroke-linejoin="round"/><circle cx="${-r * 0.28}" cy="${-r * 0.1}" r="${r * 0.13}" fill="${C.ink}"/><circle cx="${r * 0.28}" cy="${-r * 0.1}" r="${r * 0.13}" fill="${C.ink}"/><path d="M ${-r * 0.25} ${r * 0.35} Q 0 ${r * 0.15} ${r * 0.25} ${r * 0.35}" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/></g>`;
}
// とぶ 虫（あたまは みぎ。dir=-1 で ひだりむき）
function bugFly(x, y, t, dir = 1) {
  const fl = Math.sin(t * 40) * 18;
  return `<g transform="translate(${x} ${y}) scale(${dir} 1)"><ellipse cx="-10" cy="-20" rx="26" ry="11" fill="#dfeaf0" stroke="#9fb3bd" stroke-width="3" transform="rotate(${-30 + fl} -2 -8)"/><ellipse cx="-10" cy="-14" rx="24" ry="10" fill="#eef4f7" stroke="#9fb3bd" stroke-width="3" transform="rotate(${-8 + fl * 0.6} -2 -8)"/>
    <ellipse cx="-12" cy="2" rx="24" ry="15" fill="${EW.bug}"/><circle cx="18" cy="0" r="13" fill="${EW.bug}"/><circle cx="23" cy="-3" r="4.5" fill="#fff"/><circle cx="24.5" cy="-3" r="2" fill="#000"/>
    <path d="M 26 -9 L 38 -22 M 22 -11 L 28 -27" stroke="${EW.bug}" stroke-width="3" stroke-linecap="round"/><path d="M -20 14 l -6 12 M -8 16 l -2 12 M 4 14 l 6 11" stroke="${EW.bug}" stroke-width="3" stroke-linecap="round"/></g>`;
}
const shield = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -56 L 48 -38 V 4 Q 48 44 0 62 Q -48 44 -48 4 V -38 Z" fill="${C.accent}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M -20 2 l 14 16 l 26 -32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>`;
SCENES.push({
  id: 'out',
  draw(t) {
    let out = paperBg() + topBadge();
    const X0 = 570, CY = 440, S = 0.85;
    const lx = x => X0 + x * S, ly = y => CY + y * S;
    out += g(canal(t, { th: 235, wax: 1 }), { x: X0, y: CY, s: S });
    out += g(text(lx(-70), 150, 'いりぐち', { size: 40, w: 900 }) + text(lx(CW), ly(-270), 'こまく', { size: 40, w: 900, fill: '#56728a' }), { o: prog(t, 0.4, 0.4) });
    // 運ばれて、かわいて、ぽろっ
    const Ta = cue(0) + 0.2, Tb = fr(0, 0.72), Tc = Tb + 0.9;
    const mv = eio(prog(t, Ta, Tb - Ta)), dry = prog(t, fr(0, 0.35), fr(0, 0.7) - fr(0, 0.35)), fall = prog(t, Tb, Tc - Tb);
    const col = mix(EW.wax, EW.waxDry, dry), lnc = mix(EW.waxD, EW.waxDryLn, dry);
    if (t < Tc + 1.6) {
      const xx = lerp(440, -8, mv), fx = lx(xx) - fall * 70, fyv = ly(wallY(Math.max(xx, 0)) - 34) + fall * fall * 270;
      for (let i = 0; i < 3; i++) { const ax = xx + 160 - i * 60 - ((t * 50) % 60); if (mv < 1 && ax > 20) out += arrow(lx(ax + 40), ly(wallY(ax) + 34), lx(ax - 10), ly(wallY(ax) + 34), { col: C.redUi, w: 5, head: 13, o: 0.7 * prog(t, Ta, 0.3) * (1 - prog(mv, 0.85, 0.15)) }); }
      out += g(waxLump(0, 0, 36, col, lnc, fall * 220), { x: fx, y: fyv, o: 1 - prog(t, Tc + 0.9, 0.6) });
      out += burst(lx(-250), ly(210), 'ぽろっ', t, Tb + 0.25, { col: EW.waxD, size: 56, end: cue(1) - 0.2, r: -8 });
      out += pop(badge('だんだん かわく', { fill: EW.waxD, size: 38 }), t, fr(0, 0.4), lx(330), ly(-150), { end: cue(1) - 0.2 });
    }
    // 役目
    out += pop(badge('みみあかの だいじな やくめ', { fill: C.accent, size: 46 }), t, cue(1) + 0.2, 1120, 150);
    out += pop(shield(1.3), t, cue(1) + 0.9, lx(60), ly(0));
    // ばいきん・カビ：近づいても ふえられずに しぼむ
    const g0 = fr(2, 0.02), g1 = fr(2, 0.4);
    if (t > g0 && t < g1 + 1.4) [[0, 150, 300, 54], [0.35, 90, 470, 44], [0.6, 250, 520, 38]].forEach(([d, x0, y0, r], i) => {
      const k = eo(prog(t, g0 + d, 1.3)), bk = prog(t, g1 - 0.3 + d * 0.3, 0.8);
      const x = lerp(x0 - 200, lx(-190) - 60 + i * 30, k) - bk * 60, y = lerp(y0, ly(-70 + i * 80), k) + Math.sin(t * 3 + i) * 8;
      out += germ(x, y, r * (1 - bk * 0.7), t, i, (1 - bk) * prog(t, g0 + d, 0.2));
    });
    out += g(cross(0, 0, 0.6), { x: lx(-230), y: ly(10), o: win(t, g1 - 0.1, g1 + 1.0, 0.2) });
    // 虫：にがくて 引き返す（頭は 進む 向き）
    const b0 = fr(2, 0.5), b1 = fr(2, 0.72), b2 = b1 + 0.9;
    if (t > b0) {
      const a = eo(prog(t, b0, b1 - b0)), r = prog(t, b2, 1.6);
      const bx = r > 0 ? lerp(lx(-190), -120, r * r) : lerp(-100, lx(-190), a), by = ly(40) + Math.sin(t * 5) * 14 - (r > 0 ? r * 120 : (1 - a) * 160);
      out += g(bugFly(0, 0, t, r > 0 ? -1 : 1), { x: bx, y: by, s: 1.9 });
      out += burst(lx(-330), ly(-190), 'にがい！', t, b1 + 0.1, { col: '#7a5a1e', size: 52, end: b2 + 1.2, r: -6 });
    }
    out += chipsRow([['ばいきん・カビが ふえるのを ふせぐ', C.accent], ['にがくて むしが はいるのも ふせぐ', C.ochre]], t, 960, 770, { start: fr(2, 0.1), step: fr(2, 0.6) - fr(2, 0.1), size: 40 });
    return out;
  },
});

// 8. カサカサと ベタベタ。日本では 10人の うち 7〜8人が カサカサ。体の 設計図で 決まる
SCENES.push({
  id: 'types',
  draw(t) {
    let out = paperBg() + topBadge();
    const LX = 520, RX = 1400, CY = 350;
    // カサカサ
    let d = card(640, 300) + text(0, -100, 'カサカサ', { size: 60, w: 900, fill: '#9a7a2a' });
    [[-200, 24, 2.3, 10], [-120, 76, 1.9, -40], [-64, 8, 2.6, 30], [22, 66, 2.1, 70], [88, 4, 2.4, -20], [160, 62, 2.0, 40], [222, 16, 1.8, -60], [-14, 104, 1.7, 15], [-230, 90, 1.5, 50], [240, 96, 1.5, -15]].forEach(([x, y, s, r]) => { d += flake(x, y, s, EW.waxDry, r); });
    out += pop(d, t, 0.3, LX, CY);
    // ベタベタ
    let w = card(640, 300) + text(0, -100, 'ベタベタ', { size: 60, w: 900, fill: EW.waxWetLn });
    w += `<path d="M -150 60 Q -160 -4 -70 4 Q -20 -30 40 2 Q 130 -16 150 50 Q 160 104 60 100 Q 40 130 20 100 Q -40 110 -70 96 Q -84 126 -100 96 Q -150 100 -150 60 Z" fill="${EW.waxWet}" stroke="${EW.waxWetLn}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-60" cy="30" rx="34" ry="10" fill="#fff" opacity="0.4" transform="rotate(-10 -60 30)"/><ellipse cx="70" cy="34" rx="22" ry="7" fill="#fff" opacity="0.35"/>`;
    out += pop(w, t, fr(0, 0.5), RX, CY);
    out += pop(text(0, 0, 'と', { size: 60, w: 900, fill: C.muted }), t, fr(0, 0.45), 960, CY);
    // 10人の うち 7〜8人
    const pO = win(t, cue(1) - 0.2, cue(2) - 0.3, 0.4);
    if (pO > 0) {
      let p = '';
      for (let i = 0; i < 10; i++) {
        const x = 420 + i * 120, dry = i < 7, half = i === 7;
        const body = c => `<circle cy="-44" r="30" fill="${c}"/><path d="M -40 44 Q -40 -8 0 -8 Q 40 -8 40 44 Z" fill="${c}"/>`;
        let one = body(dry || half ? EW.waxDry : EW.waxWet);
        if (half) one += `<clipPath id="hf"><rect x="0" y="-80" width="60" height="130"/></clipPath><g clip-path="url(#hf)">${body(EW.waxWet)}</g>`;
        one += `<circle cy="-44" r="30" fill="none" stroke="${dry ? EW.waxDryLn : EW.waxWetLn}" stroke-width="4"/><path d="M -40 44 Q -40 -8 0 -8 Q 40 -8 40 44 Z" fill="none" stroke="${dry ? EW.waxDryLn : EW.waxWetLn}" stroke-width="4" stroke-linejoin="round"/>`;
        p += pop(one, t, cue(1) + 0.2 + i * 0.12, x, 650, { d: 0.35 });
      }
      p += g(`<path d="M 372 716 V 734 H 1308 V 716" stroke="${EW.waxDryLn}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, fr(1, 0.3), 0.4) });
      p += pop(badge('にほんでは 10にんの うち 7〜8にんが カサカサ', { fill: '#9a7a2a', size: 40 }), t, fr(1, 0.35), 840, 784);
      out += g(p, { o: pO });
    }
    // 体の 設計図（親から もらう。1もじの ちがい）
    const gO = prog(t, cue(2) - 0.2, 0.4);
    if (gO > 0) {
      let q = '';
      q += pop(miniFace(64, CH.hairG) + text(0, 100, 'おや', { size: 34, w: 900 }), t, cue(2), 330, 640);
      q += pop(miniFace(48, CH.hairB, { baby: true }) + text(0, 84, 'こ', { size: 34, w: 900 }), t, cue(2) + 0.5, 600, 656);
      const ak = prog(t, cue(2) + 0.3, 0.5);
      q += arrow(410, 640, lerp(410, 536, eo(ak)), 640, { col: C.accent, w: 9, head: 22, o: ak });
      // 設計図の 文字の ならび
      const bx = 760, n = 13, hi = 7, sk = prog(t, fr(2, 0.4), 0.5);
      let sp = `<rect x="${bx - 30}" y="566" width="${n * 66 + 48}" height="148" rx="20" fill="#eaf1f7" stroke="${C.blueUi}" stroke-width="5"/>`;
      for (let i = 0; i < n; i++) {
        const on = i === hi, pulse = on ? 1 + 0.08 * Math.sin(t * 6) : 1;
        sp += g(`<rect x="-25" y="-34" width="50" height="68" rx="10" fill="${on ? C.red : '#fff'}" stroke="${on ? '#a82c1c' : '#b9c9d6'}" stroke-width="4"/>` + (on ? '' : `<path d="M -10 -8 H 10 M -10 8 H 10" stroke="#c9d6e0" stroke-width="5" stroke-linecap="round"/>`), { x: bx + 18 + i * 66, y: 640, s: pulse });
      }
      q += g(sp + text(bx + n * 33 - 6, 532, 'からだの せっけいず', { size: 38, w: 900, fill: C.blueUi }), { o: sk });
      q += pop(arrow(0, 62, 0, 12, { col: C.red, w: 8, head: 20 }) + g(badge('ここの 1もじで きまる', { fill: C.red, size: 38 }), { y: 96 }), t, fr(2, 0.72), bx + 18 + hi * 66, 690);
      out += g(q, { o: gO });
    }
    // どちらでも だいじょうぶ
    out += pop(g(okIcon(), { s: 2.2 }), t, cue(3) + 0.2, LX + 250, CY - 100) + pop(g(okIcon(), { s: 2.2 }), t, cue(3) + 0.5, RX + 250, CY - 100);
    out += pop(badge('どちらでも だいじょうぶ', { fill: C.accent, size: 50, pad: 44 }), t, cue(3) + 0.8, 960, 150);
    return out;
  },
});

// 9. 答え と みてみよう（注意つき）
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1270, 56, 900);
      let a = pop(card(1520, 170) + `<circle cx="-670" cy="0" r="50" fill="${C.accent}"/>` + text(-670, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-592, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 290, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['つくるのは いりぐちの ちかく', EW.oilLn], ['ひふが そとへ うごく', C.redUi], ['かわいて ぽろっと おちる', EW.waxD]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おとなに、みみの いりぐちを みて もらう', C.ink, cue(1)],
        [warnIcon(0.5), 'みみの あなに、ぼうや ゆびを いれない', C.red, cue(2)],
        [warnIcon(0.5), 'おくまで いじると、おしこんで ふさがる', C.red, cue(3)],
        [okIcon(), 'そうじは おとなが、いりぐちを そっと ふく くらい', C.accent, cue(4)],
        [warnIcon(0.5), 'めんぼうは、ちいさい この とどかない ところに', C.red, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1090, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 100); });
      // 絵
      const PX = 1590, PYc = 490;
      let p = card(540, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      // ① 大人に 入り口を 見て もらう
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = g(sideHead(t, { towel: true }), { x: -90, y: -30, s: 0.52 });
        q += `<circle cx="-104" cy="-18" r="34" fill="none" stroke="${C.blueUi}" stroke-width="7"/><line x1="-76" y1="-40" x2="56" y2="-112" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 9" opacity="0.6"/>`;
        q += g(`<circle r="92" fill="#fff8ec" stroke="${C.blueUi}" stroke-width="9"/>` + g(earFront(1), { s: 0.4, x: -6 }), { x: 140, y: -150 });
        q += cap('カサカサ？ ベタベタ？');
        p += g(q, { o: p1 });
      }
      // ②③ ぼうを 入れると、おくへ おしこむ
      const p2 = ph(cue(2) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        const S2 = 0.35, x0 = -196, push = eio(prog(t, cue(2) + 0.6, 1.4)) * 0.35 + eio(prog(t, cue(3) + 0.3, 1.6)) * 0.65;
        const wx = lerp(150, 1010, push);
        let q = g(canal(t, { th: 260, wax: 0 }), { x: x0, y: -40, s: S2 });
        q += g(waxLump(0, 0, 36 + push * 36, EW.wax, EW.waxD) + (push > 0.8 ? waxLump(26, 30, 30) + waxLump(20, -34, 28) : ''), { x: x0 + wx * S2, y: -40 + 8, s: 0.6 });
        q += g(swab(520), { x: x0 + (wx - 40) * S2, y: -40 + 4, s: 0.62 });
        q += g(cross(0, 0, 0.62), { x: -170, y: -150, o: prog(t, cue(2) + 1.4, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(2) + 1.4, 0.3))) });
        q += g(cap('いれない！', C.red), { o: 1 - prog(t, cue(3) - 0.1, 0.3) }) + g(cap('おくで ふさがって しまう', C.red), { o: prog(t, cue(3) + 0.2, 0.3) });
        p += `<clipPath id="lkc"><rect x="-262" y="-272" width="524" height="544" rx="22"/></clipPath><g clip-path="url(#lkc)">${g(q, { o: p2 })}</g>`;
      }
      // ④ 入り口を そっと ふく
      const p4 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p4 > 0) {
        let q = g(sideHead(t, { towel: false }), { x: -20, y: -70, s: 0.5 });
        const wxo = Math.sin(t * 3) * 14, wyo = Math.cos(t * 3) * 10;
        q += `<g transform="translate(${-74 + wxo} ${-44 + wyo}) scale(0.85)"><path d="M -40 -26 Q -4 -44 26 -24 Q 44 2 22 28 Q -10 44 -38 24 Q -56 0 -40 -26 Z" fill="#fff" stroke="#b9c2c6" stroke-width="5"/><path d="M -22 -6 Q -2 -16 14 -4 M -18 10 Q 0 2 12 12" stroke="#d5dde0" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-150" y="-4" width="120" height="40" rx="20" fill="${CH.skin}" stroke="${EW.skinLn}" stroke-width="5" transform="rotate(14 -90 16)"/></g>`;
        q += pop(g(okIcon(), { s: 1.8 }), t, cue(4) + 1.4, 190, -190);
        q += cap('いりぐちを そっと', C.accent);
        p += g(q, { o: p4 });
      }
      // ⑤ 小さい 子の 手が とどかない 所に
      const p5 = prog(t, cue(5) - 0.1, 0.3);
      if (p5 > 0) {
        let q = `<rect x="-230" y="-150" width="300" height="16" rx="6" fill="#b08d62"/><path d="M -200 -134 l 0 40 M 40 -134 l 0 40" stroke="#b08d62" stroke-width="10"/>`;
        q += `<g transform="translate(-90 -210)"><rect x="-44" y="-40" width="88" height="100" rx="12" fill="#eaf4fa" stroke="#8fb3c6" stroke-width="6"/><rect x="-50" y="-58" width="100" height="24" rx="8" fill="${C.blueUi}"/>` + [-24, -8, 8, 24].map(x => `<line x1="${x}" y1="-22" x2="${x}" y2="46" stroke="#cfe3ea" stroke-width="6"/><ellipse cx="${x}" cy="-22" rx="6" ry="9" fill="#fff" stroke="#b9c2c6" stroke-width="2"/>`).join('') + `</g>`;
        q += `<g transform="translate(110 198) scale(0.42)">${brother(NOW.t + 1, { pose: 'cheer', eyes: 'wide', mouth: 'o', look: [-6, -8] })}</g>`;
        q += arrow(120, -30, 120, -110, { col: C.muted, w: 6, head: 16, dash: '10 10' }) + text(100, -70, 'とどかない', { size: 30, w: 900, fill: C.muted, anchor: 'end' });
        q += cap('とどかない ところに', C.red);
        p += g(q, { o: p5 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「みみあか」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
