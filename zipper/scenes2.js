// みのまわり図鑑 動画「ファスナーは、どうして ひっぱるだけで しまるの？」
// 出どころ：everyday-trivia trivia/zipper-slider.md（メモ：ideas/notes/zipper.md）。絵の形は サイトの図 assets/figures-zipper.js と そろえて ある
// 色の約束：ひだりの は＝あお、みぎの は＝だいだい、テープ＝うすき、スライダー＝はいいろ、まんなかの はしら＝むらさき、ひきて＝あか、つめ＝みどり、ばね＝きいろ

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
// 行の中の とちゅう（f = 0〜1）の秒
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}


// ---------- ファスナーの道具 ----------
const ZP = {
  L: '#6a98bd', LD: '#3f6f96', R: '#e09d62', RD: '#b06f37', tape: '#f0e2b0', tapeD: '#d6c48c', sl: '#b9bcc0', slD: '#7d8287', slL: '#e4e6e8',
  pil: '#8f83bf', pilD: '#5f5591', tab: '#c9634e', tabD: '#9c4636', claw: '#2e8a63', clawD: '#1f6346', spring: '#e5b844',
  coat: '#8fb7a4', coatD: '#5f8f78', inner: '#fff3dc', skin: '#f6d6bd', skinLn: '#d9a888', hair: '#4b3226', way: '#f6f4ec',
};
const f1 = v => (Math.round(v * 10) / 10).toString();
// ひとつの は（まえから）。あたまが +x を むく。あたまの さきが x=4、ねもとが x=-17
const zEl = (side, s = 1) => {
  const c = side === 'L' ? ZP.L : ZP.R, d = side === 'L' ? ZP.LD : ZP.RD;
  return `<g transform="scale(${s})"><rect x="-17" y="-3" width="9" height="6" rx="1.2" fill="${d}"/><path d="M-9 -3H1.5A3 3 0 0 1 1.5 3H-9Z" fill="${c}"/><circle cx="0.6" cy="0" r="1.3" fill="${d}" opacity="0.7"/></g>`;
};
// ファスナーの くさり。P(s)={x,y,tx,ty}：まん中の せん（s は うえむきに ふえる）。D(s)：ひらき（かたがわ）。p：はの あいだ（かたがわは 2p ごと）。n：はの かず
function zChain(P, D, n, o = {}) {
  const p = o.p || 7, sc = o.s || 1, s0 = o.s0 || 0;
  // ひだりの は（sg=-1）は ひだりへ、みぎの は（sg=+1）は みぎへ ひらく（あたまは いつも まん中を むく）
  const side = (s, sg) => { const q = P(s), d = D(s); return [q.x - sg * q.ty * d, q.y + sg * q.tx * d]; };
  const axis = (s, sg) => {
    const a = side(s - 0.5, sg), b = side(s + 0.5, sg);
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    return sg < 0 ? [-ty, tx] : [ty, -tx];
  };
  let tapes = '', els = '';
  if (!o.noTape) for (const sg of [-1, 1]) {
    const pts = [];
    for (let s = s0 - p; s <= s0 + n * p + p; s += 2) {
      const q = side(s, sg), ax = axis(s, sg);
      pts.push(`${f1(q[0] - ax[0] * (o.tapeIn || 24) * sc)} ${f1(q[1] - ax[1] * (o.tapeIn || 24) * sc)}`);
    }
    tapes += `<path d="M${pts.join('L')}" fill="none" stroke="${ZP.tape}" stroke-width="${f1((o.tapeW || 18) * sc)}" stroke-linejoin="round"/>`;
  }
  for (let k = 0; k <= n; k++) {
    const s = s0 + k * p, sg = k % 2 ? 1 : -1;
    if (o.range && (s < o.range[0] || s > o.range[1])) continue;
    const q = side(s, sg), ax = axis(s, sg);
    const deg = (Math.atan2(ax[1], ax[0]) * 180) / Math.PI;
    els += `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f1(deg)})">${zEl(sg < 0 ? 'L' : 'R', sc)}</g>`;
  }
  return tapes + els;
}
const zVert = (cx, yb) => s => ({ x: cx, y: yb - s, tx: 0, ty: -1 });
// スライダー（まえから）。cx, yt：うえの はし（かたぐち）。たかさ 40
const zSlider = (cx, yt, s = 1, o = {}) => {
  const w1 = 30 * s, w2 = 23 * s, h = 40 * s;
  const body = `M${f1(cx - w1)} ${f1(yt)}L${f1(cx + w1)} ${f1(yt)}L${f1(cx + w2)} ${f1(yt + h)}L${f1(cx - w2)} ${f1(yt + h)}Z`;
  let out = `<path d="${body}" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.3" stroke-linejoin="round"/>`;
  out += `<path d="M${f1(cx - w1 + 4 * s)} ${f1(yt + 4 * s)}L${f1(cx + w1 - 4 * s)} ${f1(yt + 4 * s)}" stroke="${ZP.slL}" stroke-width="${f1(2 * s)}" stroke-linecap="round"/>`;
  if (o.tab !== false) {
    out += `<rect x="${f1(cx - 4 * s)}" y="${f1(yt + 6 * s)}" width="${f1(8 * s)}" height="${f1(10 * s)}" rx="${f1(2 * s)}" fill="${ZP.slD}"/>`;
    out += `<rect x="${f1(cx - 7 * s)}" y="${f1(yt + 12 * s)}" width="${f1(14 * s)}" height="${f1(40 * s)}" rx="${f1(5 * s)}" fill="${ZP.tab}" stroke="${ZP.tabD}" stroke-width="1"/>`;
    out += `<rect x="${f1(cx - 3 * s)}" y="${f1(yt + 38 * s)}" width="${f1(6 * s)}" height="${f1(9 * s)}" rx="${f1(3 * s)}" fill="#fff" opacity="0.8"/>`;
  }
  return out;
};
// まえから みた ファスナー全体。cx, yb：いちばん した。sTop：スライダーの うえの はし（かたぐち）の たかさ。した＝かみあう、うえ＝V の じに ひらく
function zipFront(cx, yb, n, sTop, o = {}) {
  const sc = o.s || 1, k = o.k || 0.32, h = 40 * sc, d0 = 9 * sc, sB = sTop - h, p = 7 * sc;
  const D = s => (s <= sB ? 0 : s <= sTop ? d0 * Math.pow((s - sB) / h, 1.6) : d0 + (s - sTop) * k);
  let inner = '';
  if (o.inner) {
    const l = [], r = [];
    for (let s = sB; s <= n * p + p; s += 3) { l.push(`${f1(cx - D(s))} ${f1(yb - s)}`); r.unshift(`${f1(cx + D(s))} ${f1(yb - s)}`); }
    inner = `<path d="M${l.join('L')}L${r.join('L')}Z" fill="${o.inner}"/>`;
  }
  return inner + zChain(zVert(cx, yb), D, n, { s: sc, p }) + (o.noSlider ? '' : zSlider(cx, yb - sTop, sc, o));
}
// スライダーの なか（うえの いたを とった ところ）。単位は u。まん中 x=0、かたぐち（うえの はし）y=0、でぐち（したの はし）y=CUT.h
const CUT = { sc: 1.6, h: 150, dT: 24, extra: 70, above: 60, k: 0.35, out: 29.5 };
CUT.sM = CUT.extra + CUT.h * 0.28; CUT.sT = CUT.extra + CUT.h; CUT.p2 = 14 * CUT.sc;
const cutD = s => (s <= CUT.sM ? 0 : s <= CUT.sT ? CUT.dT * Math.pow((s - CUT.sM) / (CUT.sT - CUT.sM), 1.5) : CUT.dT + (s - CUT.sT) * CUT.k);
const cutY = s => CUT.h + CUT.extra - s;
const CUT_BODY = (() => { const w1 = 38 * CUT.sc, w2 = 28 * CUT.sc; return `M${-w1} 0L${w1} 0L${w2} ${CUT.h}L${-w2} ${CUT.h}Z`; })();
// shift：はの ならびの ずれ（-CUT.p2〜0）。へらすと はが したへ すすむ（しめる）、ふやすと うえへ すすむ（あける）
//   lid：うえの いたの こさ、lidOff：いたを とった ぐあい 0〜1、yhi：ワイの じの しるし、wallHi：ななめの かべの しるし、pilHi：はしらの しるし
function cutView(shift, { lid = 0, lidOff = 0, yhi = 0, wallHi = 0, pilHi = 0, t = 0 } = {}) {
  const { sc, h, extra, sT, sM } = CUT, P = zVert(0, h + extra), p = 7 * sc;
  const nn = Math.ceil((sT + CUT.above + 4 * p) / p);
  let out = zChain(P, cutD, nn, { s: sc, p, s0: shift });
  out += `<path d="${CUT_BODY}" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const pl = [], pr = [];
  for (let s = extra; s <= sT + 0.01; s += 3) { const d = cutD(s) + CUT.out, y = cutY(s); pl.push(`${f1(-d)} ${f1(y)}`); pr.unshift(`${f1(d)} ${f1(y)}`); }
  out += `<path d="M${pl.join('L')}L${pr.join('L')}Z" fill="${ZP.way}"/>`;
  if (wallHi > 0) {
    const wl = [], wr = [];
    for (let s = sM - 6; s <= sT + 0.01; s += 3) { const d = cutD(s) + CUT.out, y = cutY(s); wl.push(`${f1(-d)} ${f1(y)}`); wr.push(`${f1(d)} ${f1(y)}`); }
    out += `<g fill="none" stroke="${ZP.tab}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(wallHi)}"><path d="M${wl.join('L')}"/><path d="M${wr.join('L')}"/></g>`;
  }
  out += zChain(P, cutD, nn, { s: sc, p, s0: shift, noTape: true, range: [extra + 2, sT - 2] });
  // まんなかの はしら
  if (pilHi > 0) out += `<circle cx="0" cy="26" r="${34 + Math.sin(t * 5) * 2}" fill="${ZP.pil}" opacity="${0.28 * clamp(pilHi)}"/>`;
  out += `<path d="M-13 2L13 2L2.5 50Q0 55 -2.5 50Z" fill="${ZP.pil}" stroke="${ZP.pilD}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (yhi > 0) {
    const yl = [], yr = [];
    for (let s = sT; s >= sM - 0.01; s -= 3) { const d = cutD(s) + 10 * Math.min(1, (s - sM) / 30 + 0.25), y = cutY(s); yl.push(`${f1(-d)} ${f1(y)}`); yr.push(`${f1(d)} ${f1(y)}`); }
    const ym = cutY(sM) + 10;
    out += `<g fill="none" stroke="#f6b500" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${0.8 * clamp(yhi)}"><path d="M${yl.join('L')}L0 ${f1(ym)}L0 ${h - 4}"/><path d="M${yr.join('L')}L0 ${f1(ym)}"/></g>`;
  }
  out += `<path d="${CUT_BODY}" fill="none" stroke="${ZP.slD}" stroke-width="1.8" stroke-linejoin="round"/>`;
  if (lid > 0) {
    const w1 = 38 * sc;
    out += `<g transform="translate(${f1(lidOff * 74)} ${f1(-lidOff * 50)}) rotate(${f1(lidOff * 16)})" opacity="${clamp(lid)}"><path d="${CUT_BODY}" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M${-w1 + 8} 8L${w1 - 8} 8" stroke="${ZP.slL}" stroke-width="4" stroke-linecap="round"/><rect x="-8" y="14" width="16" height="22" rx="4" fill="${ZP.slD}"/>` +
      `<rect x="-14" y="28" width="28" height="104" rx="11" fill="${ZP.tab}" stroke="${ZP.tabD}" stroke-width="1.6"/><rect x="-6" y="96" width="12" height="24" rx="6" fill="#fff" opacity="0.8"/></g>`;
  }
  return out;
}
const CUTX = 800, CUTY = 176, CK = 4.0;
const cp = (x, y) => [CUTX + x * CK, CUTY + y * CK];
const cutAt = inner => `<g transform="translate(${CUTX} ${CUTY}) scale(${CK})">${inner}</g>`;
// よこから きった は（うえに へこみ、したに でっぱり。まん中 ±14）。L：ひだりの は（あお）
const sideBar = (x, y, L) => {
  const c = L ? ZP.L : ZP.R, d = L ? ZP.LD : ZP.RD, x0 = L ? x - 96 : x - 22, x1 = L ? x + 22 : x + 96;
  return `<path d="M${x0} ${f1(y)}H${x - 14}Q${x} ${f1(y + 9)} ${x + 14} ${f1(y)}H${x1}V${f1(y + 9)}H${x + 14}Q${x} ${f1(y + 18)} ${x - 14} ${f1(y + 9)}H${x0}Z" fill="${c}" stroke="${d}" stroke-width="1.3" stroke-linejoin="round"/>`;
};
// かさなった は（よこから）。pitch 14 で すっぽり はまる
function sideStack(x, y, n, pitch = 14, first = 0) {
  let out = '';
  for (let i = n - 1; i >= 0; i--) out += sideBar(x, y + i * pitch, (i + first) % 2 === 0);
  return out;
}
// ひきてを はなすと とまる スライダー（よこから）。k：0＝ひきてを ひいて いる（つめが ぬけて うごく）、1＝はなした（つめが はの あいだ）。off：はの ならびの ずれ
function lockSide(x, y, k, off = 0) {
  let out = `<rect x="${x - 60}" y="${y + 6}" width="${12 * 11 + 120}" height="4" fill="${ZP.tapeD}"/>`;
  for (let i = -6; i < 18; i++) {
    const L = ((i % 2) + 2) % 2 === 0, tx = x + i * 11 + off;
    out += `<rect x="${f1(tx)}" y="${y}" width="7" height="16" rx="2" fill="${L ? ZP.L : ZP.R}" stroke="${L ? ZP.LD : ZP.RD}" stroke-width="1"/>`;
  }
  const bx = x + 26, bw = 80, gx = x + 5 * 11 + 7 + 2, cy = lerp(y - 6, y + 12, k), sy = lerp(y - 34, y - 24, k);
  out += `<rect x="${bx}" y="${y - 12}" width="${bw}" height="8" rx="2" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.2"/>`;
  out += `<rect x="${bx}" y="${y + 20}" width="${bw}" height="8" rx="2" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.2"/>`;
  out += `<rect x="${bx + bw - 6}" y="${y - 12}" width="6" height="40" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.2"/>`;
  out += `<path d="M${gx - 3} ${f1(cy - 18)}H${gx + 3}V${f1(cy - 4)}L${gx} ${f1(cy)}L${gx - 3} ${f1(cy - 4)}Z" fill="${ZP.claw}" stroke="${ZP.clawD}" stroke-width="1"/>`;
  out += `<path d="M${bx + 8} ${y - 14}Q${gx} ${f1(sy - 6)} ${bx + bw - 10} ${y - 14}" fill="none" stroke="${ZP.spring}" stroke-width="3.2" stroke-linecap="round"/>`;
  out += `<path d="M${gx} ${f1(sy - 1)}V${f1(cy - 18)}" stroke="${ZP.claw}" stroke-width="2"/>`;
  out += `<g transform="rotate(${f1(lerp(-24, 0, k))} ${bx + 8} ${y - 32})"><rect x="${bx + 2}" y="${f1(lerp(y - 40, y - 34, k))}" width="${bw - 4}" height="8" rx="4" fill="${ZP.tab}" stroke="${ZP.tabD}" stroke-width="1"/></g>`;
  return out;
}
// ゆびさき
const fingertip = (x, y, r = 0, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})"><rect x="-20" y="-150" width="40" height="170" rx="20" fill="${ZP.skin}" stroke="${ZP.skinLn}" stroke-width="5"/><path d="M -11 2 Q 0 12 11 2 L 11 -14 Q 0 -22 -11 -14 Z" fill="#fbe9dc" stroke="${ZP.skinLn}" stroke-width="3"/></g>`;
// コップ（かさねる）
const cupStack = (n = 3, s = 1) => { let o = ''; for (let i = 0; i < n; i++) o += `<g transform="translate(0 ${-i * 16})"><path d="M -30 -40 L 30 -40 L 23 30 Q 22 36 16 36 L -16 36 Q -22 36 -23 30 Z" fill="${['#f4c9a0', '#bfe0f2', '#f1b8a8'][i % 3]}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M -30 -40 L 30 -40" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g>`; return `<g transform="scale(${s})">${o}</g>`; };
const OPTS = [['①', 'のりで くっつけて いる'], ['②', 'じしゃくで ひっぱりあって いる'], ['③', 'せまく なる みちが、よせて はめて いる']];

// 1. つかみ：うわぎの ファスナーを ジーッと しめる
const coatShape = (cx) => `<path d="M ${cx - 420} 1080 L ${cx - 420} 250 Q ${cx - 420} 140 ${cx - 300} 110 L ${cx - 110} 70 L ${cx} 150 L ${cx + 110} 70 L ${cx + 300} 110 Q ${cx + 420} 140 ${cx + 420} 250 L ${cx + 420} 1080 Z" fill="${ZP.coat}"/>` +
  `<path d="M ${cx - 110} 70 L ${cx} 150 L ${cx - 60} 250 L ${cx - 190} 130 Z" fill="${ZP.coatD}"/><path d="M ${cx + 110} 70 L ${cx} 150 L ${cx + 60} 250 L ${cx + 190} 130 Z" fill="${ZP.coatD}"/>` +
  `<rect x="${cx - 330}" y="620" width="170" height="26" rx="13" fill="${ZP.coatD}"/><rect x="${cx + 160}" y="620" width="170" height="26" rx="13" fill="${ZP.coatD}"/>`;
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    const CX = 1120, YB = 960, K = 3.5;
    let out = `<rect width="1920" height="1080" fill="#eef4ef"/>` + coatShape(CX);
    // スライダーが うえへ（ジーッ）
    const up = eio(prog(t, cueF(0, 0.45), Math.max(2, (cueE(0) - c0) * 0.6)));
    const sTop = lerp(70, 196, up);
    out += g(zipFront(0, 0, 32, sTop, { inner: ZP.inner }), { x: CX, y: YB, s: K });
    const sy = YB - sTop * K;
    // ひっぱる やじるし
    out += g(arrow2(CX + 170, sy + 150, CX + 170, sy + 10, C.redUi, 12), { o: win(t, cueF(0, 0.3), cueE(0) + 0.2, 0.25) });
    out += kidShow('B', t, 470, 850, { s: 0.42, start: 0.4, n: 1, bubble: false, look: [7, -3] });
    out += kidShow('S', t, 300, 850, { s: 0.42, start: 0.2, n: 0, look: [7, -3], side: 'right' });
    out += tag(CX + 6, YB - 150, CX + 500, YB - 240, 'ぴったり くっついた', prog(t, cueF(2, 0.55), 0.3), { col: C.accent, size: 46 });
    out += pop(bigQ(170), t, c3 + 0.9, 560, 330);
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 760, 250);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${ZP.LD}">ファスナー</tspan>は、どうして</text>`, { x: 760, y: 420, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひっぱるだけで しまるの？</text>`, { x: 760, y: 580, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const zt = lerp(60, 150, eio(prog(t, tt0 + 1.8, 2.2)));
      out += pop(g(zipFront(0, 0, 26, zt), { s: 4.2 }), t, tt0 + 1.6, 1640, 960);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'スライダーの なかで、なにが おきて いる？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(zipFront(0, 0, 12, 56), { s: 3.0, y: 160 }) + text(126, -196, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1668, 380);
    out += kidShow('B', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. テープ・は・スライダー ／ はの かたち（かたほうは でっぱり、はんたいは へこみ）
SCENES.push({
  id: 'teeth',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const ZX = 700, ZY = 900, K = 3.7, sTop = 104;
    const mv = eio(prog(t, c2 - 0.5, 0.8));   // はの はなしに なったら ひだりへ よせる
    const zx = lerp(ZX, 470, mv);
    out += g(zipFront(0, 0, 30, sTop), { x: zx, y: ZY, s: K });
    const U = (ux, s) => [zx + ux * K, ZY - s * K];
    const aO = 1 - prog(t, c2 - 0.6, 0.4);
    if (aO > 0) {
      const [tx1, ty1] = U(58, 170), [ex, ey] = U(22, 150), [sx, sy] = U(24, 88), [hx, hy] = U(4, 62);
      let a = tag(tx1, ty1, 1320, 200, 'テープ（ぬの）', prog(t, cueF(0, 0.22), 0.3), { col: '#9a7b2e', size: 48 });
      a += tag(ex, ey, 1320, 350, 'は（ちいさな は）', prog(t, cueF(0, 0.66), 0.3), { col: ZP.RD, size: 48 });
      a += tag(hx, hy, 1320, 650, 'ひきて（とって）', prog(t, cueF(1, 0.14), 0.3), { col: ZP.tabD, size: 48 });
      a += tag(sx, sy, 1320, 500, 'スライダー', prog(t, cueF(1, 0.5), 0.3), { col: C.ink, size: 54 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.5);
    if (bO > 0) {
      // ひとつの はを おおきく
      const [px, py] = U(-30, 156);
      let b = `<circle cx="${px}" cy="${py}" r="34" fill="none" stroke="${C.ink}" stroke-width="6"/><line x1="${px + 34}" y1="${py - 6}" x2="930" y2="330" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.7"/>`;
      let c = card(940, 620);
      c += ctext(-235, -250, 'まえから', { size: 40, w: 900, fill: C.muted }) + ctext(215, -250, 'よこから きると', { size: 40, w: 900, fill: C.muted });
      c += `<line x1="-10" y1="-270" x2="-10" y2="190" stroke="${C.line}" stroke-width="4"/>`;
      c += `<rect x="-420" y="-160" width="120" height="250" fill="${ZP.tape}"/><rect x="-326" y="-160" width="34" height="250" rx="17" fill="${ZP.tapeD}"/>` + g(zEl('L', 13), { x: -130, y: -36 });
      c += ctext(-360, 138, 'テープ', { size: 34, w: 900, fill: '#9a7b2e' }) + ctext(-150, 138, 'は', { size: 40, w: 900, fill: ZP.LD });
      // よこから きった かたち（うえが へこみ、したが でっぱり）
      const k1 = prog(t, cueF(2, 0.3), 0.3), k2 = prog(t, cueF(2, 0.66), 0.3);
      c += g(sideBar(0, 0, true), { x: 280, y: -60, s: 3.3 });
      c += tag(280, 14, 280, 150, 'でっぱり', k1, { col: ZP.LD, size: 46 });
      c += tag(280, -44, 280, -168, 'へこみ', k2, { col: ZP.LD, size: 46 });
      c += ctext(0, 258, 'どの はも おなじ かたち', { size: 44, w: 900, fill: C.ink });
      b += g(c, { x: 1390, y: 470, s: lerp(0.94, 1, eo(bO)) });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. みぎと ひだりは たがいちがい。かみあうと、でっぱりが となりの へこみに はいる
SCENES.push({
  id: 'nest',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // ひだり：まえから（かみあった は）
    const FX = 470, FY = 800, K = 9, N = 9;
    out += g(zChain(zVert(0, 0), () => 0, N, { p: 7 }), { x: FX, y: FY, s: K });
    out += pop(badge('まえから', { fill: C.muted, size: 38 }), t, 0.3, FX, 150);
    for (let k = 0; k <= N; k++) {
      const L = k % 2 === 0, y = FY - k * 7 * K, st = c0 + 1.2 + (N - k) * 0.42, o = prog(t, st, 0.25);
      if (o <= 0) continue;
      const hi = win(t, st, st + 0.5, 0.15);
      out += g(`<circle r="${22 + hi * 8}" fill="${L ? ZP.LD : ZP.RD}"/>` + text(0, 2, L ? 'ひ' : 'み', { size: 30, w: 900, fill: '#fff' }), { x: FX + (L ? -330 : 330), y, o });
    }
    out += lab(FX - 330, 880 - 660, 'ひだり', prog(t, c0 + 1.0, 0.3), { col: ZP.LD, size: 36 }) + lab(FX + 330, 880 - 660, 'みぎ', prog(t, c0 + 1.0, 0.3), { col: ZP.RD, size: 36 });
    // みぎ：よこから（かさなる）
    const sO = prog(t, c1 - 0.2, 0.5);
    if (sO > 0) {
      const SX = 1280, SY = 236, SK = 4;
      const close = eio(prog(t, cueF(1, 0.25), 1.4)), pitch = lerp(23, 14, close);
      let s = pop(badge('よこから きると', { fill: C.muted, size: 38 }), t, c1 - 0.1, SX, 150);
      s += g(sideStack(0, 0, 5, pitch), { x: SX, y: SY, s: SK });
      s += lab(SX - 60, 606, 'でっぱりが へこみに すっぽり', prog(t, cueF(1, 0.62), 0.3), { col: C.ink, size: 40 });
      s += pop(g(cupStack(3, 1.1), { x: -250, y: 14 }) + text(-196, 2, 'コップを かさねた みたい', { size: 40, w: 900, anchor: 'start' }), t, c2 + 0.5, SX - 30, 744);
      out += g(s, { o: sO });
    }
    out += kidShow('B', t, 1770, 846, { s: 0.42, start: c2 + 0.2, n: 0, bubble: false });
    out += talkBubble('B', 1716, 612, 1768, 846 - (KID_HEAD.B[0] + 14) * 0.42, 40);
    return out;
  },
});

// 5. スライダーの なかは「ワイ」の じの みち
const flowDown = (t, t0, v = 15) => -(((Math.max(0, t - t0) * v) % CUT.p2 + CUT.p2) % CUT.p2);
SCENES.push({
  id: 'inside',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const off = eio(prog(t, c1 + 0.3, 1.0));                     // うえの いたを パカッ
    const fl0 = c1 + 1.6;
    out += cutAt(cutView(flowDown(t, fl0, 13), { lid: 1 - prog(t, c1 + 0.9, 0.6), lidOff: off, yhi: win(t, cueF(1, 0.5), c2 + 0.2, 0.4) * (0.75 + 0.25 * Math.sin(t * 5)), t })) + topBadge();
    const [sx, sy] = cp(46, 60);
    out += tag(sx, sy, 1400, 300, 'スライダー', win(t, c0 + 0.4, c1 + 0.2, 0.3), { col: C.ink, size: 54 });
    out += pop(burst(0, 0, 'パカッ', t, c1 + 0.3, { col: C.ochre, size: 64, end: c1 + 1.8 }), t, c1 + 0.3, 1250, 190);
    // ワイの じ
    const yk = prog(t, cueF(1, 0.5), 0.4);
    out += g(card(520, 300) + `<path d="M -70 -90 L 0 -6 L 70 -90 M 0 -6 L 0 96" fill="none" stroke="#f6b500" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>` + text(110, -40, 'ワイ', { size: 58, w: 900, anchor: 'start' }) + text(110, 40, 'の じ', { size: 48, w: 900, anchor: 'start' }), { x: 1480, y: 330, o: yk * (1 - prog(t, c2 - 0.3, 0.4)), s: lerp(0.9, 1, eo(yk)) });
    // うえの 2つの くち
    const mk = prog(t, c2 + 0.2, 0.4);
    if (mk > 0) {
      const [lx, ly] = cp(-34, -6), [rx, ry] = cp(34, -6), bob = Math.sin(t * 5) * 8;
      out += g(arrow2(lx - 40, ly - 104 + bob, lx - 8, ly + 6 + bob, C.ink, 14) + arrow2(rx + 40, ry - 104 + bob, rx + 8, ry + 6 + bob, C.ink, 14), { o: mk });
      out += tag(rx + 44, ry + 10, 1420, 250, 'うえの 2つの くち', mk, { col: C.ink, size: 48 });
      const [ex, ey] = cp(0, CUT.h);
      out += tag(ex + 60, ey - 14, 1420, 700, 'したの 1つの くち', prog(t, cueF(2, 0.62), 0.4), { col: C.ink, size: 48 });
      out += lab(1420, 470, 'みぎと ひだり、1れつずつ', prog(t, cueF(2, 0.4), 0.4), { col: C.accent, size: 42 });
    }
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -20, eyeR: -20 }), t, 0.5, 130, 838, { s: 0.7 });
    return out;
  },
});

// 6. みちが せまく なって、まんなかへ よせる → すっぽり → とおった ところだけ 1ぽんの れつ
SCENES.push({
  id: 'merge',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const aO = 1 - prog(t, c3 - 0.6, 0.5), bO = prog(t, c3 - 0.4, 0.5);
    if (aO > 0) {
      let a = cutAt(cutView(flowDown(t, -3, 13), { wallHi: win(t, c1 + 0.2, c2 + 0.3, 0.3), t }));
      // ひろい → せまい
      const wk = win(t, c0 + 0.5, c1 + 0.4, 0.3);
      const [wl, wy] = cp(-(CUT.dT + CUT.out), 6), [wr] = cp(CUT.dT + CUT.out, 6), [nl, ny] = cp(-CUT.out, CUT.h - 8), [nr] = cp(CUT.out, CUT.h - 8);
      const dbl = (x1, x2, y, col) => arrow2((x1 + x2) / 2, y, x1, y, col, 10) + arrow2((x1 + x2) / 2, y, x2, y, col, 10);
      a += g(dbl(wl, wr, wy - 46, C.blueUi) + lab((wl + wr) / 2 + 420, wy - 46, 'ひろい', 1, { col: C.blueUi, size: 46 }) + `<line x1="${wr + 10}" y1="${wy - 46}" x2="${(wl + wr) / 2 + 340}" y2="${wy - 46}" stroke="${C.blueUi}" stroke-width="5"/>`, { o: wk });
      a += g(dbl(nl, nr, ny + 44, C.redUi) + lab((nl + nr) / 2 + 420, ny + 44, 'せまい', 1, { col: C.redUi, size: 46 }) + `<line x1="${nr + 10}" y1="${ny + 44}" x2="${(nl + nr) / 2 + 340}" y2="${ny + 44}" stroke="${C.redUi}" stroke-width="5"/>`, { o: prog(t, cueF(0, 0.5), 0.3) * (1 - prog(t, c1 + 0.1, 0.3)) });
      // ななめの かべが よせる
      const pk = win(t, c1 + 0.3, c2 + 0.3, 0.3);
      if (pk > 0) {
        const push = 10 + Math.sin(t * 6) * 8;
        [[-1, 46], [-1, 84], [1, 46], [1, 84]].forEach(([sg, y]) => {
          const d = cutD(CUT.sT - y) + CUT.out, [x0, y0] = cp(sg * (d + 16), y);
          a += g(arrow2(x0 + sg * 60 - sg * push, y0 - 14, x0 - sg * 34 - sg * push, y0 + 8, ZP.tab, 12), { o: pk });
        });
        const [kx, ky] = cp(CUT.dT + CUT.out - 8, 40);
        a += tag(kx, ky, 1440, 300, 'ななめの かべ', pk, { col: ZP.tabD, size: 48 });
        a += lab(1440, 430, 'はを まんなかへ よせる', prog(t, cueF(1, 0.5), 0.3) * pk, { col: C.ink, size: 42 });
      }
      // すべって、すっぽり（よこから）
      const rk = prog(t, c2 + 0.2, 0.5);
      if (rk > 0) {
        const u = ((t - c2 - 0.6) % 3.4 + 3.4) % 3.4, sl = eio(clamp(u / 1.5)), hold = u > 1.5;
        let c = card(760, 560) + ctext(0, -232, 'よこから みると', { size: 38, w: 900, fill: C.muted });
        let st = sideStack(0, 0, 3, 14, 1);
        st += `<g transform="translate(${f1(lerp(40, 0, sl))} ${f1(lerp(-46, -14, sl))}) rotate(${f1(lerp(-16, 0, sl))} 20 0)">${sideBar(0, 0, true)}</g>`;
        c += g(st, { x: 0, y: -30, s: 3.3 });
        c += g(arrow2(250, -200, 170, -140, C.ink, 10), { o: hold ? 0 : 1 });
        c += ctext(0, 150, hold ? 'すっぽり！' : 'ななめの さきが すべる', { size: 46, w: 900, fill: hold ? C.accent : C.ink });
        c += g(okIcon(), { x: -170, y: 150, s: 1.3, o: hold ? 1 : 0 });
        c += ctext(0, 222, 'でっぱりが へこみに はいる', { size: 34, w: 700, fill: C.muted });
        a += g(c, { x: 1480, y: 480, o: rk, s: lerp(0.94, 1, eo(rk)) });
      }
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      // とおった ところだけ 1ぽんの れつ
      const ZX = 760, ZY = 960, K = 3.7, sTop = lerp(84, 168, eio(prog(t, c3 + 0.2, Math.max(3, cueE(3) - c3))));
      let b = g(zipFront(0, 0, 32, sTop), { x: ZX, y: ZY, s: K });
      const sy = ZY - sTop * K;
      b += g(arrow2(ZX - 190, sy + 150, ZX - 190, sy + 10, C.redUi, 12), {});
      b += tag(ZX + 70, 190, 1380, 250, 'まだ わかれて いる', prog(t, c3 + 0.6, 0.3), { col: C.muted, size: 46 });
      b += tag(ZX + 12, 790, 1380, 640, 'とおった ところは 1ぽんの れつ', prog(t, cueF(3, 0.4), 0.3), { col: C.accent, size: 44 });
      b += tag(ZX + 70, sy + 80, 1380, 445, 'スライダー', prog(t, c3 + 0.3, 0.3), { col: C.ink, size: 46 });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 7. あける とき：まんなかの はしらが わける
SCENES.push({
  id: 'open',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg();
    const shift = -CUT.p2 + ((Math.max(0, t - c0 - 0.4) * 13) % CUT.p2);   // はが うえへ（スライダーは したへ）
    out += cutAt(cutView(shift, { pilHi: prog(t, cueF(1, 0.2), 0.4), t })) + topBadge();
    // スライダーを したへ ひく
    const dk = prog(t, c0 + 0.5, 0.4), bob = ((t * 0.9) % 1) * 30;
    const [ax, ay] = cp(-92, 40);
    out += g(arrow2(ax, ay + bob, ax, ay + 170 + bob, C.redUi, 16), { o: dk * (1 - ((t * 0.9) % 1) * 0.5) });
    out += lab(ax - 60, ay + 300, 'したへ ひく', dk, { col: C.redUi, size: 44 });
    // はしら
    const [px, py] = cp(8, 26);
    out += tag(px, py, 1420, 230, 'まんなかの はしら', prog(t, cueF(1, 0.2), 0.3), { col: ZP.pilD, size: 50 });
    const sk = prog(t, cueF(1, 0.55), 0.4);
    if (sk > 0) {
      const [lx, ly] = cp(-30, 12), [rx, ry] = cp(30, 12);
      out += g(arrow2(lx + 10, ly + 60, lx - 110, ly - 110, ZP.LD, 14) + arrow2(rx - 10, ry + 60, rx + 110, ry - 110, ZP.RD, 14), { o: sk });
      out += lab(1420, 380, 'みぎと ひだりに わける', sk, { col: C.ink, size: 44 });
    }
    out += kidShow('S', t, 1500, 846, { s: 0.45, start: 0.3, n: 0, look: [-7, -3] });
    return out;
  },
});

// 8. ひきてを はなすと とまる スライダー（ばねと つめ）
SCENES.push({
  id: 'lock',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    const tL = cueF(0, 0.42), k = eio(prog(t, tL, 0.45));
    const off = t < tL ? -(((tL - t) * 16) % 22) : 0;
    const LX = 600, LY = 570, K = 5.6, X0 = -66, Y0 = 0;
    out += `<clipPath id="lkc"><rect x="90" y="150" width="1250" height="680" rx="30"/></clipPath><rect x="90" y="150" width="1250" height="680" rx="30" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#lkc)">${g(lockSide(X0, Y0, k, off), { x: LX + 110, y: LY, s: K })}</g>`;
    out += pop(badge('よこから みた スライダー', { fill: C.muted, size: 36 }), t, 0.3, 380, 210);
    const U = (x, y) => [LX + 110 + (X0 + x) * K, LY + (Y0 + y) * K];
    // ゆび（ひきてを つまんで いる → はなす）
    const [fx, fy] = U(98, lerp(-70, -40, k));
    out += g(fingertip(0, 0, 200, 0.9), { x: fx + k * 160, y: fy - k * 170, o: 1 - prog(t, tL + 0.2, 0.5) });
    out += pop(burst(0, 0, 'ぱっ', t, tL, { col: C.ochre, size: 56, end: tL + 1.2 }), t, tL, 1180, 300);
    // ことば
    const mvk = 1 - prog(t, tL - 0.1, 0.2);
    out += lab(1630, 330, 'ひきてを ひく', mvk, { col: ZP.tabD, size: 44 }) + lab(1630, 440, 'うごく', mvk, { col: C.accent, size: 50 });
    out += lab(1630, 330, 'ひきてを はなす', prog(t, tL + 0.1, 0.3), { col: ZP.tabD, size: 44 });
    out += pop(badge('とまる', { fill: C.redUi, size: 58, pad: 44 }), t, tL + 0.7, 1630, 450);
    const [gx, gy] = U(64, lerp(-23, -5, k)), [spx, spy] = U(38, lerp(-21, -19, k));
    out += tag(spx, spy, 300, 440, 'ばね', prog(t, cueF(1, 0.08), 0.3), { col: '#a8811f', size: 50 });
    out += tag(gx, gy, 300, 330, 'つめ', prog(t, cueF(1, 0.3), 0.3), { col: ZP.clawD, size: 50 });
    out += lab(715, 778, 'つめが はと はの あいだに はいる', prog(t, cueF(1, 0.5), 0.3), { col: ZP.clawD, size: 40 });
    return out;
  },
});

// 9. 正解 と みてみよう
const kidFace = (s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="-70" r="62" fill="${ZP.skin}"/><path d="M -62 -74 A 62 62 0 0 1 62 -74 Q 30 -108 0 -100 Q -34 -108 -62 -74 Z" fill="${ZP.hair}"/><circle cx="-22" cy="-66" r="7" fill="${ZP.hair}"/><circle cx="22" cy="-66" r="7" fill="${ZP.hair}"/><path d="M -14 -40 Q 0 -30 14 -40" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['でっぱりと へこみの は', ZP.LD], ['ワイの じの みち', ZP.pilD], ['よせて、すっぽり はめる', ZP.RD]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おとなと ゆっくり うごかして、くちを くらべる', C.ink, c1],
        [okIcon(), 'ゆびで なぞって「ひだり・みぎ」と かぞえる', C.ink, c2],
        [warnIcon(0.5), 'あご・ゆび・かみのけを はさまない', C.red, c3],
        [warnIcon(0.5), 'うごきにくい ときは、むりに ひっぱらない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 46, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 316 + i * 118); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="#f4f1e6"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const st = 64, ZK = 4.4;
        let q = g(zipFront(0, 0, 24, st), { x: -80, y: 250, s: ZK });
        const sy = 250 - st * ZK;
        q += tag(-10, sy + 6, 150, sy - 40, 'うえは 2つ', prog(t, cueF(1, 0.55), 0.3), { col: C.ink, size: 30 }) + tag(-74, sy + 40 * ZK - 4, 150, sy + 40 * ZK - 40, 'したは 1つ', prog(t, cueF(1, 0.8), 0.3), { col: C.ink, size: 30 });
        p += g(clip('lk1', q) + ctext(0, 212, 'くちを くらべる', { size: 40, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = g(zChain(zVert(0, 0), () => 0, 9, { p: 7 }), { x: -50, y: 190, s: 7 });
        const u = ((t - c2 - 0.8) % 3.2 + 3.2) % 3.2 / 3.2, idx = Math.min(7, Math.floor(u * 8));
        for (let k2 = 0; k2 <= idx; k2++) { const L = k2 % 2 === 0, y = 140 - k2 * 49; q += g(text(0, 0, L ? 'ひだり' : 'みぎ', { size: 30, w: 900, fill: L ? ZP.LD : ZP.RD, anchor: 'start' }), { x: 96, y }); }
        q += fingertip(-50 + 4, 150 - u * 8 * 49 + 34, 168, 0.95);
        p += g(clip('lk2', q) + ctext(0, 212, 'ひだり・みぎ・ひだり・みぎ', { size: 36, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<path d="M -270 160 L -270 20 Q -270 -40 -190 -50 L -70 -70 L 0 -20 L 70 -70 L 190 -50 Q 270 -40 270 20 L 270 160 Z" fill="${ZP.coat}"/>`;
        q += g(zipFront(0, 0, 12, 60, { inner: ZP.inner }), { x: 0, y: 170, s: 3 });
        q += g(kidFace(1.5), { x: 0, y: -34 });
        q += g(arrow2(-200, -120, -200, -220, C.accent, 12) + arrow2(200, -120, 200, -220, C.accent, 12), {});
        p += g(clip('lk3', q) + ctext(0, 190, 'かおを はなして', { size: 40, w: 900, fill: C.accent }) + ctext(0, 244, 'ゆっくり', { size: 44, w: 900, fill: C.red }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        const sh = Math.sin(t * 26) * 5 * (1 - prog(t, c4 + 2.2, 0.4));
        let q = g(zipFront(0, 0, 20, 70), { x: sh, y: 300, s: 5.6 });
        q += g(arrow2(170, -40, 170, -200, C.red, 16), {});
        q += g(batsu(52), { x: 170, y: -110, o: prog(t, c4 + 0.8, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.8, 0.3))) });
        p += g(clip('lk4', q) + ctext(0, 212, 'むりに ひっぱらない', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「ファスナーは、どうして ひっぱるだけで しまるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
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
