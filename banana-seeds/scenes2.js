// みのまわり図鑑 動画「バナナには たねが ないのに、つぎの バナナは どうやって そだつの？」（バナナ）
// 出どころ：everyday-trivia trivia/banana-seeds.md（絵の見本：assets/figures-banana.js、メモ：ideas/notes/banana-seeds.md）
// 色の約束：花の ころ＝みどり、じゅくした み＝きいろ、たねの もと＝白い つぶ、そだった たね＝黒くて 大きい、
// たねに なれなかった あと＝小さな 黒い つぶ、かふん・花の くき＝だいだい、先の つぼみ＝むらさき、土の 中の くき＝ちゃいろ、かれた ところ＝はいいろ

const BN = {
  peel: '#f4d03f', peelD: '#b8922a', pulp: '#fbf1cf', pulpD: '#e3d29a', seed: '#2f2a22', dot: '#4a3c2a',
  ovary: '#a9d6a0', ovaryD: '#4f8a63', ovule: '#fbf8e6', stem: '#a6d6a4', stemD: '#4f8a63', leaf: '#3e9a5f', leafD: '#2a7448', leafL: '#8fd09a',
  corm: '#b98a5e', cormD: '#7d5a3a', soil: '#dcc19a', soilD: '#b9966a', dead: '#c9c0aa', deadD: '#8f887a', bud: '#8a4f86', budD: '#5e335c',
  pollen: '#f09a3e', stalk: '#e08a2e', sky: '#dff1f7', sky2: '#f3f9ee', grass: '#8fcf7a', grassD: '#5fae5f', table: '#ecd3a4', tableD: '#d4b684',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const TAU = Math.PI * 2;

// ---------- 道具 ----------
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// だめ の しるし（赤い まると ななめの 線）
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;

// ---------- バナナの道具 ----------
// よこから 見た バナナ 1本。じくの はしが (0,0)、右へ のびて、りょうはしが 上を むく。
//   flower：先に ついた 花 0〜1、tip：先の 黒い ところ 0〜1
function fruit(len, { col = BN.peel, colD = BN.peelD, flower = 0, tip = 1 } = {}) {
  const w = len * 0.24, sw = Math.max(2, len * 0.012);
  let s = `<path d="M ${-len * 0.1} ${-w * 0.62} L ${len * 0.02} ${-w * 0.2}" stroke="#8a7a3a" stroke-width="${w * 0.42}" stroke-linecap="round"/>`;
  if (flower > 0) {
    s += `<g transform="translate(${len * 0.99} ${-w * 0.42}) rotate(-38)" opacity="${clamp(flower)}">` +
      [-28, 0, 28].map(a => `<path d="M 0 0 Q ${w * 0.5} ${-w * 0.34} ${w * 1.15} 0 Q ${w * 0.5} ${w * 0.34} 0 0 Z" transform="rotate(${a})" fill="#fbeeb6" stroke="#d9b24a" stroke-width="${sw}"/>`).join('') +
      `<line x1="0" y1="0" x2="${w * 1.35}" y2="0" stroke="#d9b24a" stroke-width="${sw * 1.6}" stroke-linecap="round"/><circle cx="${w * 1.4}" cy="0" r="${w * 0.14}" fill="#e9c24a" stroke="#b8922a" stroke-width="${sw * 0.6}"/></g>`;
  }
  s += `<path d="M 0 ${-w * 0.5} Q ${len * 0.5} ${w * 0.9} ${len} ${-w * 0.55} Q ${len * 1.03} ${-w * 0.2} ${len * 0.97} ${w * 0.05} Q ${len * 0.5} ${w * 2.1} ${-len * 0.02} ${w * 0.45} Q ${-len * 0.05} ${-w * 0.1} 0 ${-w * 0.5} Z" fill="${col}" stroke="${colD}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  s += `<path d="M ${len * 0.1} ${w * 0.35} Q ${len * 0.5} ${w * 1.45} ${len * 0.9} ${-w * 0.05}" fill="none" stroke="${colD}" stroke-width="${sw * 0.8}" opacity="0.4" stroke-linecap="round"/>`;
  if (tip > 0) s += `<circle cx="${len * 0.992}" cy="${-w * 0.36}" r="${w * 0.15}" fill="#5a4a35" opacity="${clamp(tip)}"/>`;
  return s;
}
// 花の めしべの 先（fruit の 中の 座標）
const stigma = len => { const w = len * 0.24; return [len * 0.99 + w * 1.4 * Math.cos(-38 * Math.PI / 180), -w * 0.42 + w * 1.4 * Math.sin(-38 * Math.PI / 180)]; };

// わぎり。ripe：0＝花の ころ（みどり）〜1＝じゅくした み。
//   seed：0＝たねの もと（白い つぶ）、+1＝そだった たね（黒くて 大きい）、−1＝たねに なれなかった あと（小さな 黒い つぶ）
const SL3 = [[0.3, 0], [0.6, -0.42], [0.6, 0.42], [0.88, -0.62], [0.88, 0], [0.88, 0.62]];
function slice(cx, cy, r, { ripe = 1, seed = -1, wild = 0, rot = 0, hi = -1 } = {}) {
  const peel = mix(BN.ovary, wild ? '#d6d25c' : BN.peel, ripe), peelD = mix(BN.ovaryD, BN.peelD, ripe), pulp = mix('#eef6e6', BN.pulp, ripe), pulpD = mix('#c5dcc0', BN.pulpD, ripe);
  const P = (rr, a) => `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  let pts = ''; for (let i = 0; i < 5; i++) pts += (i ? ' L ' : 'M ') + P(r * 0.76, -Math.PI / 2 + rot + i * TAU / 5);
  let s = `<path d="${pts} Z" fill="${peelD}" stroke="${peelD}" stroke-width="${r * 0.5}" stroke-linejoin="round"/><path d="${pts} Z" fill="${peel}" stroke="${peel}" stroke-width="${r * 0.45}" stroke-linejoin="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="${pulp}"/>`;
  const a = Math.abs(seed), ri = r * (seed >= 0 ? lerp(0.5, 0.66, a) : lerp(0.5, 0.36, a));
  s += `<circle cx="${cx}" cy="${cy}" r="${ri * 1.14}" fill="${pulpD}" opacity="0.4"/>`;
  for (let k = 0; k < 3; k++) {
    const c = -Math.PI / 2 + rot + k * TAU / 3;
    if (hi === k) s += `<path d="M ${cx} ${cy} L ${P(ri * 1.14, c - Math.PI / 3)} A ${ri * 1.14} ${ri * 1.14} 0 0 1 ${P(ri * 1.14, c + Math.PI / 3)} Z" fill="${C.yellow}" opacity="0.5"/>`;
    s += `<line x1="${cx}" y1="${cy}" x2="${(cx + ri * 1.14 * Math.cos(c + Math.PI / 3)).toFixed(1)}" y2="${(cy + ri * 1.14 * Math.sin(c + Math.PI / 3)).toFixed(1)}" stroke="${pulpD}" stroke-width="${Math.max(2, r * 0.025)}" stroke-linecap="round"/>`;
  }
  const rs = r * (seed >= 0 ? lerp(0.05, 0.118, a) : lerp(0.05, 0.03, a)), fill = mix(BN.ovule, seed >= 0 ? BN.seed : BN.dot, a);
  for (let k = 0; k < 3; k++) {
    const c = -Math.PI / 2 + rot + k * TAU / 3;
    SL3.forEach(([rr, da], j) => {
      const x = cx + ri * rr * Math.cos(c + da), y = cy + ri * rr * Math.sin(c + da), ang = (c + da) * 57.3 + j * 23;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rs.toFixed(1)}" ry="${(rs * 0.8).toFixed(1)}" transform="rotate(${ang.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${fill}" stroke="${BN.ovaryD}" stroke-opacity="${1 - a}" stroke-width="${Math.max(1.5, r * 0.012)}"/>`;
      if (seed > 0.5) s += `<circle cx="${(x - rs * 0.3).toFixed(1)}" cy="${(y - rs * 0.3).toFixed(1)}" r="${(rs * 0.18).toFixed(1)}" fill="#fff" opacity="${(seed - 0.5) * 0.9}"/>`;
    });
  }
  return s;
}
// へやの まん中の むき（k＝0,1,2）
const chamberA = (k, rot = 0) => -Math.PI / 2 + rot + k * TAU / 3;

// ふさ（花の くき・みの だん・先の つぼみ）。みきの てっぺんが (0,0)。大きさは みきの 高さ 430 の とき。
function bunchG(k, ripe = 0) {
  const e = eo(clamp(k / 0.45)), L = 200 * clamp((k - 0.3) / 0.7);
  const ex = 100 * e, ey = lerp(-10, 40, e);
  let s = `<path d="M 0 10 Q ${ex * 0.2} ${-58 * e} ${ex * 0.68} ${-30 * e} Q ${ex} ${-8 * e} ${ex} ${ey} L ${ex} ${ey + L}" fill="none" stroke="${BN.stalk}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
  const col = mix('#8ccf7a', BN.peel, ripe), colD = mix(BN.ovaryD, BN.peelD, ripe);
  for (let i = 2; i >= 0; i--) {
    const yy = ey + 46 + i * 54, tk = clamp((L - (i * 54 + 24)) / 40); if (tk <= 0) continue;
    for (const sd of [-1, 1]) for (const an of [-52, -14]) s += `<g transform="translate(${ex + sd * 4} ${yy}) scale(${sd * tk} ${tk}) rotate(${an})">${fruit(76, { col, colD, tip: 0.8 })}</g>`;
  }
  // 先の つぼみ
  const bk = clamp(k / 0.3);
  s += `<path d="M ${ex} ${ey + L - 8} q ${24 * bk} ${22 * bk} 0 ${58 * bk} q ${-24 * bk} ${-36 * bk} 0 ${-58 * bk} Z" fill="${BN.bud}" stroke="${BN.budD}" stroke-width="3" stroke-linejoin="round"/>`;
  return s;
}
// バナナの かぶ（じめんから 上）。(x, gy)：ねもと、h：にせの みきの 高さ。
//   dead：かれぐあい 0〜1、leafK：葉の 大きさ 0〜1、nLeaf：葉の 数、sword：ほそい 葉（こども）0〜1、
//   bunch：ふさの 出ぐあい 0〜1、ripe：みの 色 0〜1、stalk：みきの 中を のぼる 花の くき 0〜1、hi：1まいの 葉と つけねを 目立たせる 0〜1
const LEAFA = [[-80, 0.84], [80, 0.8], [-48, 1.0], [48, 0.95], [-16, 0.9], [18, 0.82]];
function bplant(x, gy, h, { w = null, dead = 0, t = 0, leafK = 1, nLeaf = 6, sword = 0, bunch = 0, ripe = 0, stalk = 0, hi = 0, o = 1, side = 1, bunchO = 1, stalkO = 1 } = {}) {
  if (h < 2 || o <= 0.001) return '';
  w = w || h * 0.2;
  const stem = mix(BN.stem, BN.dead, dead), stemD = mix(BN.stemD, BN.deadD, dead), leaf = mix(BN.leaf, '#b3a784', dead), leafD = mix(BN.leafD, BN.deadD, dead), rib = mix(BN.leafL, BN.deadD, dead);
  const top = -h, L0 = h * 0.72 * leafK, sw = Math.max(2, h * 0.012);
  let s = '';
  LEAFA.slice(0, Math.ceil(nLeaf)).forEach(([a0, lk], i) => {
    const grow = clamp(nLeaf - i), sway = Math.sin(t * 1.3 + i * 1.7) * 2.5 * (1 - dead);
    const a = lerp(a0, Math.sign(a0) * (152 + i * 5), eio(dead)) + sway;   // かれると たれ下がる
    const L = L0 * lk * grow, Wd = L * lerp(0.27, 0.085, sword) * lerp(1, 0.6, dead);
    if (L < 2) return;
    const f = hi > 0 && i === 3 ? mix(leaf, '#f6d84a', hi * 0.75) : leaf;
    s += `<g transform="translate(0 ${top + h * 0.03}) rotate(${a - 90})"><path d="M ${L * 0.1} 0 Q ${L * 0.4} ${-Wd * 1.25} ${L * 0.96} ${-Wd * 0.1} Q ${L * 1.02} 0 ${L * 0.96} ${Wd * 0.1} Q ${L * 0.4} ${Wd * 1.25} ${L * 0.1} 0 Z" fill="${f}" stroke="${leafD}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>` +
      `<line x1="0" y1="0" x2="${L * 0.93}" y2="0" stroke="${rib}" stroke-width="${sw}" stroke-linecap="round"/></g>`;
  });
  // にせの みき（葉の つけねの かさなり）
  s += `<path d="M ${-w / 2} 0 L ${-w * 0.34} ${top} Q 0 ${top - w * 0.2} ${w * 0.34} ${top} L ${w / 2} 0 Z" fill="${stem}" stroke="${stemD}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  if (hi > 0) s += `<path d="M ${w * 0.5} 0 L ${w * 0.34} ${top} L ${w * 0.1} ${top} L ${w * 0.18} 0 Z" fill="#f6d84a" opacity="${hi * 0.85}"/>`;
  for (let i = 0; i < 4; i++) {
    const f = 0.1 + i * 0.22, yy = -h * f, ww = lerp(w / 2, w * 0.34, f), dir = i % 2 ? 1 : -1;
    s += `<path d="M ${-dir * ww} ${yy} Q ${dir * ww * 0.3} ${yy - h * 0.09} ${dir * ww * 0.94} ${yy - h * 0.2}" fill="none" stroke="${stemD}" stroke-width="${sw * 0.7}" opacity="0.75" stroke-linecap="round"/>`;
  }
  if (stalk > 0 && stalkO > 0) {
    const yy = top * clamp(stalk);
    s += `<g opacity="${clamp(stalkO)}"><line x1="0" y1="${-h * 0.02}" x2="0" y2="${yy}" stroke="#fff" stroke-width="${w * 0.34}" opacity="0.6" stroke-linecap="round"/><line x1="0" y1="${-h * 0.02}" x2="0" y2="${yy}" stroke="${BN.stalk}" stroke-width="${w * 0.16}" stroke-linecap="round"/></g>`;
    if (bunch <= 0) s += `<path d="M 0 ${yy - w * 0.36} Q ${w * 0.2} ${yy - w * 0.1} 0 ${yy + w * 0.08} Q ${-w * 0.2} ${yy - w * 0.1} 0 ${yy - w * 0.36} Z" fill="${BN.bud}" stroke="${BN.budD}" stroke-width="2"/>`;
  }
  if (bunch > 0 && bunchO > 0) s += `<g transform="translate(0 ${top}) scale(${side * h / 430} ${h / 430})" opacity="${bunchO}">${bunchG(bunch, ripe)}</g>`;
  return `<g transform="translate(${x} ${gy})" opacity="${clamp(o)}">${s}</g>`;
}
// 土の 中の くき（かたまり）と ね。(x, gy)：じめんの 高さ。
function corm(x, gy, r, { glow = 0, t = 0, o = 1 } = {}) {
  if (r < 2 || o <= 0.001) return '';
  let s = '';
  for (let i = 0; i < 7; i++) {
    const a = lerp(0.2, Math.PI - 0.2, i / 6), x0 = x + Math.cos(a) * r * 0.9, y0 = gy + r * 0.62 + Math.sin(a) * r * 0.5;
    s += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} q ${(Math.cos(a) * r * 0.45).toFixed(1)} ${(r * 0.3).toFixed(1)} ${(Math.cos(a) * r * 0.7).toFixed(1)} ${(r * (0.62 + (i % 2) * 0.22)).toFixed(1)}" fill="none" stroke="${BN.cormD}" stroke-width="${r * 0.06}" stroke-linecap="round" opacity="0.75"/>`;
  }
  if (glow > 0) s += `<ellipse cx="${x}" cy="${gy + r * 0.62}" rx="${r * 1.4}" ry="${r}" fill="#ffe27a" opacity="${0.7 * glow * (0.75 + 0.25 * Math.sin(t * 5))}" filter="url(#soft)"/>`;
  s += `<ellipse cx="${x}" cy="${gy + r * 0.62}" rx="${r}" ry="${r * 0.66}" fill="${BN.corm}" stroke="${BN.cormD}" stroke-width="${Math.max(3, r * 0.05)}"/>`;
  s += `<path d="M ${x - r * 0.7} ${gy + r * 0.5} Q ${x} ${gy + r * 0.72} ${x + r * 0.7} ${gy + r * 0.5} M ${x - r * 0.5} ${gy + r * 0.86} Q ${x} ${gy + r * 1.04} ${x + r * 0.5} ${gy + r * 0.86}" fill="none" stroke="${BN.cormD}" stroke-width="${Math.max(2, r * 0.03)}" opacity="0.5" stroke-linecap="round"/>`;
  return g(s, { o });
}
// そと（空と じめん）。cut＝true で 土の 中が 見える
function outdoor(gy, { cut = false, t = 0 } = {}) {
  let s = `<linearGradient id="bnsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BN.sky}"/><stop offset="1" stop-color="${BN.sky2}"/></linearGradient><rect width="1920" height="1080" fill="url(#bnsky)"/>`;
  s += cloud(1500 + t * 5, 150, 0.7, '#fff', 0.8) + cloud(1050 - t * 4, 110, 0.45, '#fff', 0.7);
  if (cut) {
    s += `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${BN.soil}"/>`;
    for (let i = 0; i < 26; i++) s += `<ellipse cx="${(rnd(i, 21) * 1920).toFixed(0)}" cy="${(gy + 40 + rnd(i, 22) * (1040 - gy)).toFixed(0)}" rx="${(8 + rnd(i, 23) * 12).toFixed(0)}" ry="${(5 + rnd(i, 24) * 6).toFixed(0)}" fill="${BN.soilD}" opacity="0.45"/>`;
    s += `<rect x="0" y="${gy - 10}" width="1920" height="20" rx="10" fill="${BN.grassD}"/>`;
  } else {
    s += `<path d="M 0 ${gy - 30} Q 480 ${gy - 70} 960 ${gy - 30} T 1920 ${gy - 40} L 1920 1080 L 0 1080 Z" fill="${BN.grass}"/><path d="M 0 ${gy + 60} Q 600 ${gy + 10} 1200 ${gy + 70} T 1920 ${gy + 50} L 1920 1080 L 0 1080 Z" fill="${BN.grassD}" opacity="0.55"/>`;
  }
  return s;
}
const OPTS = [['①', 'まんなかの くろい つぶを、つちに まく'], ['②', 'ねもとから でてくる こどもを うえる'], ['③', 'バナナの みを、まるごと つちに うめる']];

// 1. つかみ：わぎりの まん中の 黒い つぶ。かたい たねは 見当たらない
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3dc"/><rect y="650" width="1920" height="430" fill="${BN.table}"/><rect y="650" width="1920" height="12" fill="${BN.tableD}" opacity="0.5"/>`;
    out += `<ellipse cx="1000" cy="730" rx="480" ry="96" fill="#fff" filter="url(#shadow)"/><ellipse cx="1000" cy="724" rx="390" ry="70" fill="none" stroke="#e6e2d8" stroke-width="6"/>`;
    // バナナ → わぎり
    const tc = cue(0) + 0.9, cutK = prog(t, tc, 0.9), sl = prog(t, tc + 1.0, 0.4);
    if (sl < 1) {
      let b = fruit(560);
      for (let i = 0; i < 5; i++) { const k = prog(t, tc + i * 0.18, 0.12); if (k > 0) { const x = 110 + i * 85, yT = 560 * 0.24 * (-0.5 + 1.4 * (1 - Math.pow((x - 280) / 280, 2)) * 0.5), yB = yT + 150; b += `<line x1="${x}" y1="${yT - 14}" x2="${x}" y2="${lerp(yT - 14, yB, k)}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`; } }
      out += g(b, { x: 720, y: 600 + Math.sin(t * 2) * 2, o: 1 - sl });
    }
    const tz = tc + 1.9, zk = eio(prog(t, tz, 0.9));
    if (sl > 0) {
      for (let i = 0; i < 5; i++) {
        const k = back(prog(t, tc + 1.0 + i * 0.1, 0.4)); if (k <= 0) continue;
        if (i === 2 && zk > 0) continue;
        out += `<g transform="translate(${760 + i * 120} 716) scale(${k} ${k * 0.5})">${slice(0, 0, 56, { rot: i * 0.5 })}</g>`;
      }
      if (zk > 0) out += `<g transform="translate(1000 ${lerp(716, 372, zk)}) scale(1 ${lerp(0.5, 1, zk)})"><circle r="${lerp(56, 236, zk)}" fill="#fff" opacity="${0.85 * zk}" filter="url(#shadow)"/>${slice(0, 0, lerp(56, 214, zk), { rot: 1.0 })}</g>`;
      else out += `<g transform="translate(1000 716) scale(${back(prog(t, tc + 1.2, 0.4))} ${back(prog(t, tc + 1.2, 0.4)) * 0.5})">${slice(0, 0, 56, { rot: 1.0 })}</g>`;
    }
    out += kidShow('S', t, 1716, 846, { s: 0.56, start: 0.4, n: 1, bubble: false, look: [-8, -3] });
    out += kidShow('B', t, 214, 846, { s: 0.56, start: 0.2, n: 0, look: [8, -3] });
    // 黒い つぶ
    const dA = chamberA(1, 1.0), dx = 1000 + Math.cos(dA) * 214 * 0.36 * 0.6, dy = 372 + Math.sin(dA) * 214 * 0.36 * 0.6;
    out += tag(dx, dy, 1470, 170, 'くろい つぶ', prog(t, tz + 1.1, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: BN.dot, size: 46 });
    // かたい たねは？（ルーペで さがす）
    const sO = win(t, cue(2), cue(3) - 0.1, 0.3);
    if (sO > 0) {
      const a = (t - cue(2)) * 2.1;
      out += g(lensIcon(), { x: 1000 + Math.cos(a) * 130, y: 372 + Math.sin(a * 1.3) * 110, s: 0.92, o: sO });
      out += lab(1500, 330, 'かたい たねは？', sO * prog(t, cue(2) + 0.5, 0.3), { col: C.redUi, size: 46 });
    }
    // つぎの バナナは？
    const nO = prog(t, cue(3) + 0.3, 0.4);
    if (nO > 0) {
      out += pop(card(330, 330) + bplant(-40, 130, 150, { t }) + text(96, -60, '？', { size: 130, w: 900, fill: C.ochre }), t, cue(3) + 0.3, 1480, 420);
      out += lab(1480, 180, 'つぎの バナナは？', prog(t, cue(3) + 0.9, 0.3) * (1 - prog(t, cueE(3) + 0.4, 0.3)), { col: BN.leafD, size: 44 });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">バナナには <tspan fill="${BN.peelD}">たね</tspan>が ないのに、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="88" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">つぎの バナナは <tspan fill="${BN.leafD}">どうやって そだつ</tspan>の？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(slice(-250, 0, 96, { rot: 0.4 }) + g(fruit(300), { x: -110, y: -40 }) + text(280, -10, '？', { size: 130, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 770);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'つぎの バナナは、どうやって そだつ？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(fruit(210), { x: -120, y: 10, r: -8 }) + text(130, -40, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 250);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 黒い つぶの 正体：みは 花の ねもとが そだった もの。3つの へやに たねの もと。黒い つぶは その あと
SCENES.push({
  id: 'dots',
  draw(t) {
    let out = PAPER + topBadge();
    const d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const kA = eio(prog(t, cue(0) + 1.8, 2.2)), bk = eio(prog(t, cue(1) - 0.6, 0.6)), kC = eio(prog(t, cue(2) + 0.4, 2.4));
    const k = kA * (1 - bk) + kC;
    // 左：花の ころ → そだった み
    const FX = 170, FY = 400, len = lerp(330, 520, k), w = len * 0.24;
    out += g(fruit(len, { col: mix(BN.ovary, BN.peel, k), colD: mix(BN.ovaryD, BN.peelD, k), flower: 1 - k * 1.4, tip: k }), { x: FX, y: FY + Math.sin(t * 2) * 2, o: prog(t, 0.2, 0.4) });
    out += lab(430, 200, k < 0.5 ? 'はなの ころ' : 'そだった み', prog(t, 0.5, 0.3), { col: k < 0.5 ? BN.ovaryD : BN.peelD, size: 46 });
    const fo = clamp(1 - k * 2.5);
    out += tag(FX + len * 0.99 + w * 0.55, FY - w * 0.42 - w * 0.45, 800, 186, 'はな', fo * prog(t, cue(0) + 0.3, 0.3), { col: '#b8922a', size: 44 });
    out += tag(FX + len * 0.45, FY + w * 0.95, 400, 690, 'はなの ねもと', fo * prog(t, cue(0) + 1.0, 0.3), { col: BN.ovaryD, size: 44 });
    out += tag(FX + len * 0.45, FY + w * 0.95, 400, 690, 'バナナの み', clamp(k * 2.5 - 1.5), { col: BN.peelD, size: 44 });
    // 右：わぎり
    const CX = 1330, CY = 440, R = 232, zO = prog(t, cue(1) + 0.1, 0.4);
    if (zO > 0) {
      const mx = FX + len * 0.5, my0 = FY + w * 0.1, my1 = FY + w * 1.3;
      out += g(`<line x1="${mx}" y1="${my0 - 22}" x2="${mx}" y2="${my1 + 22}" stroke="${C.red}" stroke-width="7" stroke-dasharray="14 10" stroke-linecap="round"/>` +
        `<line x1="${mx}" y1="${my0 - 22}" x2="${CX - R * 0.5}" y2="${CY - R * 0.95}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/><line x1="${mx}" y1="${my1 + 22}" x2="${CX - R * 0.5}" y2="${CY + R * 0.95}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/>`, { o: zO * 0.9 });
      const h0 = cue(1) + d1 * 0.18;
      const hiK = [0, 1, 2].findIndex(i => t >= h0 + i * 0.5 && t < h0 + (i + 1) * 0.5 + (i === 2 ? 0.3 : 0));
      out += pop(`<circle r="${R + 22}" fill="#fff" filter="url(#shadow)"/>` + slice(0, 0, R, { ripe: kC, seed: -kC, hi: hiK }), t, cue(1) + 0.2, CX, CY);
      for (let i = 0; i < 3; i++) {
        const a = chamberA(i);
        out += pop(`<circle r="34" fill="${C.blueUi}"/>` + text(0, 3, i + 1, { size: 42, w: 900, fill: '#fff' }), t, h0 + i * 0.5, CX + Math.cos(a) * (R + 64), CY + Math.sin(a) * (R + 64), { end: cue(2) + 0.2 });
      }
      out += lab(1690, 450, 'へやが 3つ', prog(t, h0 + 1.5, 0.3) * (1 - prog(t, cue(2), 0.3)), { col: C.blueUi, size: 42 });
      const a1 = chamberA(1);
      out += tag(CX + Math.cos(a1) * R * 0.44, CY + Math.sin(a1) * R * 0.44, 1690, 240, 'たねの もと', prog(t, cue(1) + d1 * 0.6, 0.3) * (1 - prog(t, cue(2) + 0.3, 0.3)), { col: BN.ovaryD, size: 44 });
      const rd = R * 0.36 * 0.88;
      out += tag(CX + Math.cos(a1) * rd, CY + Math.sin(a1) * rd, 1470, 770, 'たねに なれなかった あと', prog(t, cue(2) + Math.max(3.0, d2 * 0.5), 0.3), { col: BN.dot, size: 42 });
    }
    return out;
  },
});

// 4. やせいの バナナ：黒くて かたい たねが ぎっしり。かふんが つくと たねが そだち、みが ふくらむ
const WILD = { c: '#d6d25c', d: '#8a8a2e' };
const jungle = () => [[-40, 1000, 520, -50], [1960, 980, 560, -130], [1960, 60, 420, 150], [-30, 260, 300, 20]].map(([x, y, L, a]) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M 0 0 Q ${L * 0.4} ${-L * 0.3} ${L} 0 Q ${L * 0.4} ${L * 0.3} 0 0 Z" fill="#cfe8c4"/><line x1="0" y1="0" x2="${L * 0.95}" y2="0" stroke="#b7dbac" stroke-width="8"/></g>`).join('');
const stepArrow = (x1, x2, y, o) => g(arrow2(x1, y, x2, y, C.ochre, 12), { o });
SCENES.push({
  id: 'wild',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eaf5e4"/>` + jungle() + topBadge();
    const d0 = cueE(0) - cue(0), d3 = cueE(3) - cue(3);
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4), bO = prog(t, cue(3) - 0.2, 0.4);
    if (aO > 0) {
      let a = pop(`<g transform="scale(1 1.2)">${fruit(340, { col: WILD.c, colD: WILD.d })}</g>`, t, 0.3, 140, 340);
      a += lab(330, 210, 'やせいの バナナ', prog(t, 0.6, 0.3), { col: BN.leafD, size: 46 });
      const CX = 900, CY = 450, R = 246, zO = prog(t, cue(0) + 1.4, 0.4);
      if (zO > 0) {
        a += g(`<line x1="310" y1="330" x2="310" y2="478" stroke="${C.red}" stroke-width="7" stroke-dasharray="14 10" stroke-linecap="round"/>` +
          `<line x1="310" y1="330" x2="${CX - R * 0.5}" y2="${CY - R * 0.95}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/><line x1="310" y1="478" x2="${CX - R * 0.5}" y2="${CY + R * 0.95}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/>`, { o: zO * 0.9 });
        a += pop(`<circle r="${R + 22}" fill="#fff" filter="url(#shadow)"/>` + slice(0, 0, R, { ripe: 1, seed: 1, wild: 1 }), t, cue(0) + 1.5, CX, CY);
      }
      a += lab(900, 128, 'くろくて かたい たねが ぎっしり', prog(t, cue(0) + d0 * 0.5, 0.3), { col: BN.seed, size: 44 });
      // くらべる：たべる バナナ
      a += pop(card(380, 300) + ctext(0, -104, 'たべる バナナ', { size: 38, w: 900, fill: BN.peelD }) + slice(0, 30, 96, { rot: 0.4 }), t, cue(0) + d0 * 0.8, 1500, 310);
      const nk = eo(prog(t, cue(1) + 0.5, Math.max(1, cueE(1) - cue(1) - 1.4)));
      a += pop(badge(`おおい ものは 1ぽんに ${Math.round(300 * nk)}こ`, { fill: BN.seed, size: 46 }), t, cue(1) + 0.2, 900, 790);
      out += g(a, { o: aO });
      out += kidShow('S', t, 1740, 846, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left', size: 42, end: cue(3) - 0.3 });
    }
    if (bO > 0) {
      let b = lab(960, 186, 'やせいの バナナ', 1, { col: BN.leafD, size: 46 });
      const XS = [390, 960, 1530], Y = 480;
      const p1 = prog(t, cue(3) + d3 * 0.2, d3 * 0.2), s2 = eio(prog(t, cue(3) + d3 * 0.44, d3 * 0.2)), f3 = eio(prog(t, cue(3) + d3 * 0.72, d3 * 0.24));
      // ① かふんが つく
      let c1 = card(480, 430) + g(fruit(250, { col: BN.ovary, colD: BN.ovaryD, flower: 1, tip: 0 }), { x: -170, y: -30 });
      const [gx, gy] = stigma(250);
      for (let i = 0; i < 6; i++) {
        const k = eo(clamp(p1 * 1.5 - i * 0.08)), bob = Math.sin(t * 4 + i) * 5 * (1 - k);
        c1 += `<circle cx="${lerp(-196 + i * 16, -170 + gx + (i % 3 - 1) * 8, k)}" cy="${lerp(-176 + (i % 2) * 18, -30 + gy + (i % 2) * 9 - 4, k) + bob}" r="9" fill="${BN.pollen}" stroke="#b96a1e" stroke-width="2"/>`;
      }
      c1 += ctext(-136, -128, 'かふん', { size: 32, w: 900, fill: '#b96a1e' }) + ctext(0, 162, 'かふんが つく', { size: 44, w: 900, fill: '#b96a1e' });
      b += pop(c1, t, cue(3) + 0.1, XS[0], Y);
      // ② たねが そだつ
      const st2 = cue(3) + d3 * 0.38;
      b += stepArrow(XS[0] + 250, XS[1] - 250, Y, prog(t, st2, 0.3));
      b += pop(card(480, 430) + slice(0, -34, 132, { ripe: s2 * 0.7, seed: s2, wild: 1 }) + ctext(0, 162, 'たねが そだつ', { size: 44, w: 900, fill: BN.seed }), t, st2, XS[1], Y);
      // ③ みが ふくらむ
      const st3 = cue(3) + d3 * 0.66, L3 = lerp(250, 300, f3);
      b += stepArrow(XS[1] + 250, XS[2] - 250, Y, prog(t, st3, 0.3));
      let c3 = card(480, 430) + `<g transform="translate(${-L3 / 2} -70) scale(1 ${lerp(0.9, 1.3, f3)})">${fruit(L3, { col: mix(BN.ovary, WILD.c, f3), colD: mix(BN.ovaryD, WILD.d, f3) })}</g>`;
      [[-190, -120], [196, -110], [150, 70], [-170, 60]].forEach(([x, y], i) => { c3 += sparkle(x, y, 20 + (i % 2) * 8, f3 * (0.6 + 0.4 * Math.sin(t * 6 + i))); });
      c3 += ctext(0, 162, 'みが ふくらむ', { size: 44, w: 900, fill: WILD.d });
      b += pop(c3, t, st3, XS[2], Y);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. たべる バナナ：かふんが つかなくても みだけが ふとる。だから たねが ほとんど できない
SCENES.push({
  id: 'nopollen',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fff6da"/>` + topBadge();
    const d0 = cueE(0) - cue(0);
    out += lab(960, 186, 'わたしたちが たべる バナナ', prog(t, 0.3, 0.3), { col: BN.peelD, size: 46 });
    const XS = [390, 960, 1530], Y = 480;
    // ① かふんが つかなくても
    const xk = prog(t, cue(0) + d0 * 0.46, 0.3);
    let c1 = card(480, 430) + g(fruit(250, { col: BN.ovary, colD: BN.ovaryD, flower: 1, tip: 0 }), { x: -170, y: -10 });
    for (let i = 0; i < 6; i++) c1 += `<circle cx="${-150 + (i % 3) * 22 + Math.sin(t * 2 + i) * 4}" cy="${-150 + Math.floor(i / 3) * 22 + Math.cos(t * 2.4 + i) * 4}" r="9" fill="${BN.pollen}" stroke="#b96a1e" stroke-width="2" opacity="${1 - xk * 0.5}"/>`;
    c1 += g(noSign(52), { x: -128, y: -139, o: xk, s: lerp(1.4, 1, eo(xk)) });
    c1 += ctext(20, -140, 'かふん', { size: 34, w: 900, fill: '#b96a1e' }) + ctext(0, 162, 'かふんが つかなくても', { size: 40, w: 900, fill: '#b96a1e' });
    out += pop(c1, t, cue(0) + 0.4, XS[0], Y);
    // ② みだけが ふとる
    const st2 = cue(0) + d0 * 0.64, f2 = eio(prog(t, cue(0) + d0 * 0.72, d0 * 0.24)), L2 = lerp(250, 310, f2);
    out += stepArrow(XS[0] + 250, XS[1] - 250, Y, prog(t, st2, 0.3));
    let c2 = card(480, 430) + `<g transform="translate(${-L2 / 2} -70) scale(1 ${lerp(0.9, 1.25, f2)})">${fruit(L2, { col: mix(BN.ovary, BN.peel, f2), colD: mix(BN.ovaryD, BN.peelD, f2), tip: f2 })}</g>`;
    [[-190, -120], [196, -110], [150, 70], [-170, 60]].forEach(([x, y], i) => { c2 += sparkle(x, y, 20 + (i % 2) * 8, f2 * (0.6 + 0.4 * Math.sin(t * 6 + i))); });
    c2 += ctext(0, 162, 'みだけが ふとる', { size: 44, w: 900, fill: BN.peelD });
    out += pop(c2, t, st2, XS[1], Y);
    // ③ たねは ほとんど できない
    const st3 = cue(1) - 0.2, s3 = eio(prog(t, cue(1) + 0.4, 2.0));
    out += stepArrow(XS[1] + 250, XS[2] - 250, Y, prog(t, st3, 0.3));
    out += pop(card(480, 430) + slice(0, -34, 132, { ripe: s3, seed: -s3 }) + ctext(0, 162, 'たねは ほとんど できない', { size: 38, w: 900, fill: BN.dot }), t, st3, XS[2], Y);
    return out;
  },
});

// 6. 木では なく 草：みきに 見えるのは 葉の つけねの かさなり。まん中を 花の くきが のぼる
// にせの みきの わぎり（葉の つけねが うちから そとへ かさなる）。k：0〜1 で うちがわから じゅんに 出る
function sheathRings(R, k, core = 0) {
  const N = 6; let s = '';
  for (let i = N; i >= 1; i--) {
    const kk = clamp(k * N - (i - 1)); if (kk <= 0) continue;
    const r = R * (0.17 + 0.83 * i / N), th = R * 0.83 / N, a0 = i * 2.2;
    s += `<circle r="${r.toFixed(1)}" fill="${i % 2 ? '#c9e9c4' : '#a6d6a4'}" stroke="${BN.stemD}" stroke-width="5" opacity="${kk}"/>`;
    s += `<path d="M ${(Math.cos(a0) * (r - th)).toFixed(1)} ${(Math.sin(a0) * (r - th)).toFixed(1)} Q ${(Math.cos(a0 + 0.3) * (r - th * 0.3)).toFixed(1)} ${(Math.sin(a0 + 0.3) * (r - th * 0.3)).toFixed(1)} ${(Math.cos(a0 + 0.6) * r).toFixed(1)} ${(Math.sin(a0 + 0.6) * r).toFixed(1)}" fill="none" stroke="${BN.stemD}" stroke-width="5" stroke-linecap="round" opacity="${kk}"/>`;
  }
  s += `<circle r="${R * 0.17}" fill="${mix('#eef6e6', BN.stalk, core)}" stroke="${core > 0.5 ? '#b96a1e' : BN.stemD}" stroke-width="5"/>`;
  return s;
}
const tuft = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + [[-52, -70, -26], [-24, -112, -10], [0, -134, 0], [26, -108, 12], [54, -74, 26]].map(([dx, dy]) => `<path d="M ${dx * 0.3 - 9} 0 Q ${dx * 0.5 - 6} ${dy * 0.6} ${dx} ${dy} Q ${dx * 0.5 + 12} ${dy * 0.5} ${dx * 0.3 + 9} 0 Z" fill="${BN.leaf}" stroke="${BN.leafD}" stroke-width="4" stroke-linejoin="round"/>`).join('') + '</g>';
SCENES.push({
  id: 'grass',
  draw(t) {
    const GY = 740, PX = 600, H = 360;
    let out = outdoor(GY, { t }) + topBadge();
    const d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    const gk = eo(prog(t, 0.2, 0.9));
    const hi = win(t, cue(2) + d2 * 0.25, cue(3) - 0.2, 0.4);
    const stalk = eio(prog(t, cue(3) + d3 * 0.12, d3 * 0.4)), bunch = eio(prog(t, cue(3) + d3 * 0.55, d3 * 0.45 + 0.8));
    out += `<ellipse cx="${PX}" cy="${GY + 4}" rx="150" ry="20" fill="#000" opacity="0.1"/>`;
    out += bplant(PX, GY, H * lerp(0.5, 1, gk), { t, hi, stalk, bunch, o: gk });
    out += pop(text(0, 0, '？', { size: 200, w: 900, fill: '#fff', extra: `stroke="${BN.leafD}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, cue(0) + 0.8, 1120, 340, { end: cue(1) - 0.1 });
    // 木の なかま？ 草の なかま？
    const tO = win(t, cue(1) + 0.1, cue(2) - 0.3, 0.3);
    if (tO > 0) {
      const xk = prog(t, cue(1) + d1 * 0.42, 0.3), ok = prog(t, cue(1) + d1 * 0.7, 0.3);
      let c = card(640, 440);
      c += tree(-160, 90, 1.5) + ctext(-160, 150, 'き', { size: 50, w: 900 }) + g(cross(-160, -30, 1.0), { o: xk, s: lerp(1.4, 1, eo(xk)) });
      c += tuft(160, 90, 1.25) + ctext(160, 150, 'くさ', { size: 50, w: 900, fill: BN.leafD }) + g(`<circle cx="160" cy="-20" r="120" fill="none" stroke="${C.red}" stroke-width="14"/>`, { o: ok });
      out += g(c, { x: 1340, y: 440, o: tO, s: lerp(0.95, 1, eo(tO)) });
      out += lab(1340, 160, 'バナナは どっちの なかま？', tO, { col: C.ink, size: 44 });
    }
    // みきを わぎりに すると
    const zO = prog(t, cue(2) + 0.1, 0.4);
    if (zO > 0) {
      const CX = 1340, CY = 420, R = 216, cy0 = GY - H * 0.45, lo = zO * (1 - prog(t, cue(3) + d3 * 0.45, 0.4));
      out += g(`<line x1="${PX - 46}" y1="${cy0}" x2="${PX + 46}" y2="${cy0}" stroke="${C.red}" stroke-width="7" stroke-dasharray="14 10" stroke-linecap="round"/>` +
        `<line x1="${PX + 46}" y1="${cy0}" x2="${CX - R * 0.5}" y2="${CY - R * 0.95}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/><line x1="${PX + 46}" y1="${cy0}" x2="${CX - R * 0.5}" y2="${CY + R * 0.95}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/>`, { o: lo * 0.9 });
      out += pop(`<circle r="${R + 22}" fill="#fff" filter="url(#shadow)"/>` + sheathRings(R, prog(t, cue(2) + 0.45, d2 * 0.6), stalk > 0 ? prog(t, cue(3) + 0.2, 0.5) : 0), t, cue(2) + 0.2, CX, CY);
      out += lab(CX, 130, 'みきを わぎりに すると…', zO * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: BN.stemD, size: 42 });
      out += lab(CX, 730, 'はっぱの つけねが かさなって いる', prog(t, cue(2) + d2 * 0.6, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: BN.leafD, size: 42 });
      out += tag(CX, CY, 1700, 190, 'はなの くき', prog(t, cue(3) + 0.5, 0.3), { col: '#b96a1e', size: 44 });
      out += lab(CX, 730, 'まんなかを のぼって、てっぺんから でる', prog(t, cue(3) + d3 * 0.35, 0.3), { col: '#b96a1e', size: 42 });
    }
    return out;
  },
});

// 7. 一生に 一度：みが なると 上は かれる。でも 土の 中の くきは 生きて いる
const basket = (x, y) => `<g transform="translate(${x} ${y})"><path d="M -120 0 L 120 0 L 96 130 L -96 130 Z" fill="#cf9f62" stroke="#8a6238" stroke-width="6" stroke-linejoin="round"/>` +
  [28, 62, 96].map(yy => `<line x1="${-120 + yy * 0.18}" y1="${yy}" x2="${120 - yy * 0.18}" y2="${yy}" stroke="#8a6238" stroke-width="4" opacity="0.6"/>`).join('') +
  [-70, -24, 24, 70].map(xx => `<line x1="${xx}" y1="4" x2="${xx * 0.84}" y2="126" stroke="#8a6238" stroke-width="4" opacity="0.6"/>`).join('') + `<rect x="-132" y="-12" width="264" height="24" rx="12" fill="#b98548" stroke="#8a6238" stroke-width="5"/></g>`;
SCENES.push({
  id: 'once',
  draw(t) {
    const GY = 570, PX = 600, H = 300;
    let out = outdoor(GY, { cut: true, t }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    const ripe = eio(prog(t, cue(0) + 0.3, d0 * 0.7));
    const hv = eio(prog(t, cue(1) + 0.2, 1.3)), dead = eio(prog(t, cue(1) + d1 * 0.3, d1 * 0.6)), glow = prog(t, cue(2) + 0.6, 0.6);
    out += corm(PX, GY, 96, { glow, t });
    out += bplant(PX, GY, H, { t, dead, bunch: 1, ripe, bunchO: hv > 0 ? 0 : 1 });
    [[PX + 150, GY - H + 60], [PX + 20, GY - H + 190], [PX + 160, GY - H + 170]].forEach(([x, y], i) => { out += sparkle(x, y, 22 + i * 4, ripe * (1 - hv) * (0.6 + 0.4 * Math.sin(t * 6 + i))); });
    // とり入れた ふさは かごへ
    const BX = 1500, BY = 330;
    out += g(basket(BX + 70, BY + 150), { o: prog(t, cue(1) - 0.1, 0.4) });
    if (hv > 0) out += `<g transform="translate(${lerp(PX, BX, hv)} ${lerp(GY - H, BY, hv) - Math.sin(hv * Math.PI) * 110}) scale(${H / 430})">${bunchG(1, 1)}</g>` + g(basket(BX + 70, BY + 150), { o: hv >= 1 ? 1 : 0 });
    out += pop(badge('みを つけるのは いっしょうに 1かいだけ', { fill: BN.peelD, size: 44 }), t, cue(0) + d0 * 0.3, 1340, 190, { end: cue(2) - 0.2 });
    out += tag(PX + 40, GY - 150, 1080, 400, 'じめんから うえは かれる', prog(t, cue(1) + d1 * 0.55, 0.3), { col: BN.deadD, size: 44 });
    out += tag(PX + 80, GY + 66, 1160, 690, 'つちの なかの くき', prog(t, cue(2) + 0.3, 0.3), { col: BN.cormD, size: 44 });
    out += pop(badge('いきて いる！', { fill: '#d4612a', size: 46 }), t, cue(2) + 1.4, 1160, 780);
    return out;
  },
});

// 8. こども：土の 中の くきの わきから 新しい 芽。そだって つぎの バナナが なる。はなして うえて ふやす
const shoot = (x1, y1, x2, y2, k, o = 1) => k <= 0 || o <= 0 ? '' : g(`<path d="M ${x1} ${y1} Q ${x2 - 6} ${y1 + 16} ${x2} ${y2}" fill="none" stroke="${BN.cormD}" stroke-width="40" stroke-linecap="round" pathLength="1" stroke-dasharray="${k} 2"/><path d="M ${x1} ${y1} Q ${x2 - 6} ${y1 + 16} ${x2} ${y2}" fill="none" stroke="${BN.corm}" stroke-width="30" stroke-linecap="round" pathLength="1" stroke-dasharray="${k} 2"/>`, { o });
const shovel = () => `<g transform="rotate(28)"><rect x="-7" y="-150" width="14" height="150" rx="7" fill="#9a7438"/><rect x="-26" y="-164" width="52" height="18" rx="9" fill="#7d5a3a"/><path d="M -32 0 L 32 0 L 26 62 Q 0 92 -26 62 Z" fill="#aab4bd" stroke="#6f7a84" stroke-width="5" stroke-linejoin="round"/></g>`;
SCENES.push({
  id: 'sucker',
  draw(t) {
    const GY = 570, PX = 540, H = 300, SX = 760, S2 = 960, NX = 1290;
    let out = outdoor(GY, { cut: true, t }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
    const u1 = prog(t, cue(0) + d0 * 0.3, 0.9), k1 = eo(prog(t, cue(0) + d0 * 0.3 + 0.8, 1.1));
    const g1 = eio(prog(t, cue(3) + 0.2, d3 * 0.5)), st1 = eio(prog(t, cue(3) + d3 * 0.42, d3 * 0.2)), bn1 = eio(prog(t, cue(3) + d3 * 0.58, d3 * 0.4)), rp1 = eio(prog(t, cue(3) + d3 * 0.85, 1.6));
    const pO = 1 - prog(t, cue(3) + 0.2, d3 * 0.4);
    // 親：かれた まま → きえて、きりかぶだけ
    out += `<rect x="${PX - 30}" y="${GY - 30}" width="60" height="34" rx="8" fill="${BN.dead}" stroke="${BN.deadD}" stroke-width="4"/>`;
    out += bplant(PX, GY, H, { t, dead: 1, o: pO });
    // 土の 中
    out += shoot(PX + 80, GY + 62, SX, GY + 6, u1);
    out += corm(PX, GY, 96, { glow: 0.6 * (1 - g1), t });
    out += corm(SX, GY, 88 * g1, { t });
    // こども 2（あとで はなして うえる）
    const u2 = prog(t, cue(3) + d3 * 0.62, 0.8), k2 = eo(prog(t, cue(3) + d3 * 0.62 + 0.7, 1.0));
    const cutK = prog(t, cue(4) + d4 * 0.2, 0.4), mv = eio(prog(t, cue(4) + d4 * 0.36, d4 * 0.3)), grow2 = eo(prog(t, cue(4) + d4 * 0.72, 1.6));
    out += shoot(SX + 74, GY + 58, S2, GY + 6, u2, 1 - prog(t, cue(4) + d4 * 0.33, 0.3));
    const x2 = lerp(S2, NX, mv), y2 = GY - Math.sin(mv * Math.PI) * 190;
    if (mv > 0) out += corm(x2, y2, 36, { t });
    out += bplant(x2, y2, 110 * k2 + 46 * grow2, { t, sword: 1, nLeaf: 3 });
    if (cutK > 0 && mv < 1) {
      out += g(`<line x1="${S2 - 58}" y1="${GY + 6}" x2="${S2 - 58}" y2="${GY + 96}" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>`, { o: cutK * (1 - prog(t, cue(4) + d4 * 0.36, 0.3)) });
      out += g(shovel(), { x: S2 - 20, y: GY + 20 - Math.abs(Math.sin((t - cue(4)) * 6)) * 14 * (1 - mv), o: cutK * (1 - prog(t, cue(4) + d4 * 0.4, 0.3)) });
    }
    // こども 1：にょきっ → 大きく なって ふさが つく
    out += bplant(SX, GY, 120 * k1 + g1 * (H - 120), { t, sword: 1 - g1, nLeaf: lerp(3, 6, g1), stalk: st1, stalkO: 1 - bn1, bunch: bn1, ripe: rp1 });
    if (k1 > 0 && k1 < 1) for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 4), r = 30 + 60 * k1; out += `<circle cx="${SX + Math.cos(a) * r}" cy="${GY + Math.sin(a) * r * 0.6}" r="${8 * (1 - k1)}" fill="${BN.soilD}"/>`; }
    const lO = 1 - prog(t, cue(3) - 0.1, 0.3);
    out += tag(SX + 8, GY - 70, 1130, 300, 'バナナの こども', prog(t, cue(1) + 0.3, 0.3) * lO, { col: BN.leafD, size: 46 });
    out += lab(1130, 390, '「きゅうが」', prog(t, cue(1) + d1 * 0.55, 0.3) * lO, { col: BN.leafD, size: 46 });
    out += tag(PX + 60, GY + 70, 300, 760, 'つちの なかの くき', prog(t, cue(0) + 0.3, 0.3) * lO, { col: BN.cormD, size: 40 });
    out += lab(1310, 250, 'つぎの バナナが なった！', prog(t, cue(3) + d3 * 0.88, 0.3) * (1 - prog(t, cue(4) - 0.1, 0.3)), { col: BN.peelD, size: 46 });
    out += lab(1345, 250, 'はなして、べつの ばしょに うえる', prog(t, cue(4) + d4 * 0.3, 0.3), { col: BN.leafD, size: 44 });
    // カメレオンは 芽の ほうを 向く（kidShow は 右むきなので うらがえす）。吹き出しは 頭を さす
    out += `<g transform="translate(3400 0) scale(-1 1)">${kidShow('K', t, 1700, GY + 4, { s: 0.6, start: cue(2) - 0.9, n: 0, bubble: false })}</g>`;
    out += talkBubble('K', 1500, 370, 1628, 468, 46);
    return out;
  },
});

// 9. 正解 と みてみよう
const handIcon = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-44" y="-56" width="88" height="120" rx="40" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><path d="M -22 -44 L -22 -10 M 0 -48 L 0 -10 M 22 -44 L 22 -10" stroke="${CH.skinShade}" stroke-width="4" stroke-linecap="round"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -620, as = OPTS[1][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.accent}"/>` + text(NXc, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['くろい つぶは たねの もとの あと', BN.dot], ['みが なるのは 1かいだけ', BN.peelD], ['ねもとの こどもが つぎの バナナ', BN.leafD]], t, 960, 540, { start: 2.6, step: 1.5, size: 34, gap: 22 });
      a += pop(slice(0, 0, 84, { rot: 0.4 }), t, 2.6, 330, 700) + pop(bplant(-20, 110, 130, { t, bunch: 1, ripe: 1 }), t, 4.1, 960, 700) + pop(bplant(-50, 110, 130, { t }) + bplant(60, 110, 64, { t, sword: 1, nLeaf: 3 }), t, 5.6, 1570, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 172);
      const items = [
        [slice(0, 0, 36, { rot: 0.4 }), [['おとなに わぎりに して もらって、', cue(1)], ['まんなかの くろい つぶを みよう', cue(1)]], C.ink],
        [warnIcon(0.5), [['ほうちょうは、', cue(2)], ['かならず おとなが つかう', cue(2)]], C.red],
        [bplant(0, 34, 44, {}), [['しょくぶつえんで バナナを みつけたら、', cue(3)], ['ねもとの こどもを さがそう', cue(3)]], C.ink],
        [warnIcon(0.5), [['みるだけ。', cue(4)], ['はっぱや みは ひっぱらない', cue(4)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 950, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① わぎりの まん中
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf3dc"/>` + slice(-70, 10, 150, { rot: 0.4 });
        q += `<circle cx="-70" cy="10" r="${66 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/><line x1="-23" y1="-37" x2="92" y2="-96" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>`;
        q += ctext(180, -136, 'くろい', { size: 36, w: 900, fill: C.red }) + ctext(180, -92, 'つぶ', { size: 36, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② ほうちょうは おとな
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf3dc"/><rect x="-250" y="20" width="500" height="130" rx="20" fill="#d9b07a" stroke="#a87f4a" stroke-width="6"/>`;
        q += g(fruit(330), { x: -190, y: 30 });
        const ky = -64 + Math.abs(Math.sin(t * 3)) * 14;
        q += `<g transform="translate(84 ${ky}) rotate(-4)"><path d="M -150 -34 L 40 -34 L 40 22 L -110 22 Q -150 14 -150 -34 Z" fill="#dfe5ea" stroke="#8a949d" stroke-width="5" stroke-linejoin="round"/><rect x="40" y="-38" width="150" height="46" rx="16" fill="#5a4636"/></g>`;
        q += `<g transform="translate(200 ${ky - 10})"><rect x="-56" y="-44" width="124" height="84" rx="38" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><path d="M -30 -40 L -30 30 M -4 -42 L -4 34 M 22 -42 L 22 34" stroke="${CH.skinShade}" stroke-width="4" stroke-linecap="round"/></g>`;
        q += ctext(-196, -140, 'きるのは', { size: 38, w: 900, fill: C.red }) + ctext(-196, -94, 'おとな', { size: 38, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ ねもとの こども
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1), p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p3 > 0 || p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${BN.sky}"/><rect x="-300" y="130" width="600" height="60" fill="${BN.grass}"/>`;
        q += bplant(-70, 140, 190, { t }) + bplant(40, 140, 70, { t, sword: 1, nLeaf: 3 });
        if (p4 <= 0) {
          q += `<ellipse cx="42" cy="84" rx="${66 + Math.sin(t * 5) * 3}" ry="${78 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/>`;
          q += ctext(196, -30, 'ねもとに', { size: 34, w: 900, fill: C.red }) + ctext(196, 14, 'こども', { size: 34, w: 900, fill: C.red });
        } else {
          q += g(eyeIcon(0.34), { x: 196, y: -120, o: p4 }) + ctext(196, -56, 'みるだけ', { size: 38, w: 900, fill: C.accent, extra: `opacity="${p4}"` });
          q += g(handIcon(0, 0, 150, 0.62) + noSign(64), { x: 190, y: 64, o: p4 });
        }
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: Math.max(p3, p4) });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 846, { s: 0.62, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「バナナには たねが ないのに…」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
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
