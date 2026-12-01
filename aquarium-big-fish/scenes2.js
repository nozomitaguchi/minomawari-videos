// みのまわり図鑑 動画「すいぞくかんの おおきな さかなは、となりの ちいさな さかなを たべちゃわないの？」（すいぞくかん）
// 出どころ：everyday-trivia trivia/fish-aquarium-tankmates.md（絵の見本：assets/figures-aquarium.js、メモ：ideas/notes/aquarium-big-fish.md）
// 色の約束：水＝みずいろ、サメ＝はいいろ、ハタ＝ちゃいろ、小さな魚＝きいろ・オレンジ・あお、えさ＝あか、かかりの人＝みどり
// 動く 魚は、いつも 頭が 進む ほうを 向く（dir と 動く 向きを そろえる）。食べられる 場面 そのものは かかない。

const AQ = {
  w1: '#c9e8f2', w2: '#7fbfd9', w3: '#4f9cc0', night1: '#101c33', night2: '#27456e', shark: '#8e9aa3', sharkD: '#5f6c75', belly: '#eef1f2',
  grp: '#b98a5e', grpD: '#8a6340', y: '#f2c23a', yD: '#b8902a', o: '#f08a4b', oD: '#b9602a', b: '#5aa7ea', bD: '#2f6fae', pale: '#e6e2d2', paleD: '#aaa493',
  food: '#d9604c', foodD: '#a8402f', keeper: '#2e8a63', keeperD: '#1f6648', sand: '#ecd9a6', sandD: '#d2bb82', floor: '#3d4d5e', deck: '#eef1ec', deckD: '#c8d0c8', rock: '#8d99a6', coral: '#f08aa0',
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
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
const okMark = (r = 40, col = C.red) => `<circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * 0.22}"/>`;
const check = (s = 1, col = '#2e8a63') => `<path d="M ${-14 * s} 0 L ${-3 * s} ${12 * s} L ${16 * s} ${-14 * s}" fill="none" stroke="${col}" stroke-width="${7 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
// くふうの 題（上の まん中）
const kufuu = (n, str, t, col, cx = 960) => pop(`<circle cx="0" cy="0" r="40" fill="${col}"/>` + text(0, 3, n, { size: 46, w: 900, fill: '#fff' }), t, 0.3, cx - (tw(str, 46, 900) + 120) / 2 + 20, 84) +
  g(`<rect x="${-(tw(str, 46, 900) + 56) / 2}" y="-40" width="${tw(str, 46, 900) + 56}" height="80" rx="40" fill="#fff" stroke="${col}" stroke-width="5"/>` + ctext(0, 2, str, { size: 46, w: 900, fill: col }), { x: cx + 50, y: 84, o: prog(t, 0.4, 0.4) });

// ---------- 生きものの 道具 ----------
// サメ（シロワニの ような 形）。(x,y)＝体の まん中、dir＝1 で 右むき。s＝1 で 長さ およそ 175。
//   mouth：'closed' | 'open'、sleepy：ねむそうな 目、full：おなかの ふくらみ 0〜1、rot：かたむき（度）
function shark(x, y, s = 1, dir = 1, { mouth = 'closed', sleepy = 0, t = 0, full = 0, o = 1, rot = 0 } = {}) {
  if (o <= 0.001) return '';
  const wag = Math.sin(t * 5 + x * 0.003) * 9;
  const body = 'M78 4Q70 -20 30 -22Q-20 -22 -62 -4Q-70 0 -62 6Q-20 20 30 18Q66 16 78 4Z';
  const m = mouth === 'open'
    ? `<path d="M76 6Q62 27 38 15Q58 10 76 6Z" fill="#7a3b34"/><path d="M44 14l3 5l3 -5M53 14l3 5l3 -5M62 12l3 5l3 -5" fill="#fff"/>`
    : `<path d="M74 8Q60 16 42 13" fill="none" stroke="#4d575e" stroke-width="2" stroke-linecap="round"/><path d="M50 14l2 3l2 -3M58 14l2 3l2 -3" fill="#fff"/>`;
  const eye = sleepy > 0.5 ? `<path d="M50 -6q6 5 11 0" fill="none" stroke="#2a2924" stroke-width="2.6" stroke-linecap="round"/>`
    : `<circle cx="56" cy="-6" r="4.4" fill="#fff"/><circle cx="57" cy="-6" r="2.5" fill="#2a2924"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -60 0)"><path d="M-58 0L-96 -34Q-86 -6 -80 2Q-88 14 -94 22Z" fill="${AQ.sharkD}"/></g>
    <path d="M-4 -20L10 -48L22 -21Z" fill="${AQ.sharkD}"/><path d="M-40 -12L-32 -28L-26 -12Z" fill="${AQ.sharkD}"/><path d="M14 14L2 34L30 16Z" fill="${AQ.sharkD}"/>
    <path d="${body}" fill="${AQ.belly}"/><path d="M78 4Q70 -20 30 -22Q-20 -22 -62 -4Q-20 2 30 4Q60 6 78 4Z" fill="${AQ.shark}"/>
    <path d="${body}" fill="none" stroke="${AQ.sharkD}" stroke-width="1.4" stroke-linejoin="round"/>
    ${full > 0 ? `<ellipse cx="-2" cy="${11 + 4 * full}" rx="38" ry="${7 + 9 * full}" fill="${AQ.belly}" stroke="${AQ.sharkD}" stroke-width="1.2"/>` : ''}
    <path d="M30 -12v14M36 -12v14M42 -11v12" stroke="${AQ.sharkD}" stroke-width="1.6"/>${eye}${m}</g>`;
}
// 進む むき（角度 a：ラジアン）へ 頭を 向けた サメ。左へ 進む ときは うらがえして、おなかが 下に なるように する
const sharkA = (x, y, s, a, o = {}) => Math.cos(a) >= 0 ? shark(x, y, s, 1, { ...o, rot: a * 180 / Math.PI }) : shark(x, y, s, -1, { ...o, rot: a * 180 / Math.PI - 180 });
// 小さな 魚。(x,y)＝体の まん中、dir＝1 で 右むき。s＝1 で 長さ およそ 36。
function fish(x, y, s = 1, dir = 1, { col = AQ.y, colD = AQ.yD, t = 0, o = 1, weak = 0, rot = 0 } = {}) {
  if (o <= 0.001) return '';
  const wag = Math.sin(t * 9 + x * 0.02 + y * 0.03) * 14 * (1 - weak * 0.6);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -10 0)"><path d="M-10 0L-22 -9Q-18 0 -22 9Z" fill="${colD}"/></g>
    <path d="M-2 -8Q3 -15 8 -7Z" fill="${colD}"/>
    <path d="M14 0Q10 -9 0 -9Q-8 -9 -12 0Q-8 9 0 9Q10 9 14 0Z" fill="${col}" stroke="${colD}" stroke-width="1"/>
    ${weak > 0.5 ? `<path d="M5 -3l4 2" stroke="#2a2924" stroke-width="1.3" stroke-linecap="round"/>` : `<circle cx="7" cy="-2" r="2.3" fill="#fff"/><circle cx="7.6" cy="-2" r="1.4" fill="#2a2924"/>`}</g>`;
}
// せの 高い 魚（チョウチョウウオの ような 形）。s＝1 で 長さ およそ 50、高さ およそ 52。
function tallFish(x, y, s = 1, dir = 1, { t = 0, o = 1 } = {}) {
  const wag = Math.sin(t * 8 + x * 0.02) * 12;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -16 0)"><path d="M-16 0L-30 -11Q-26 0 -30 11Z" fill="${AQ.oD}"/></g>
    <path d="M20 0Q14 -24 -2 -26Q-18 -18 -18 0Q-18 18 -2 26Q14 24 20 0Z" fill="#fff0b8" stroke="${AQ.oD}" stroke-width="1.4"/>
    <path d="M-8 -22Q-12 0 -8 22M2 -25Q-2 0 2 25" fill="none" stroke="${AQ.o}" stroke-width="4"/>
    <path d="M10 -14Q7 0 10 14" fill="none" stroke="#2a2924" stroke-width="3" opacity="0.6"/>
    <circle cx="12" cy="-4" r="2.6" fill="#fff"/><circle cx="12.6" cy="-4" r="1.5" fill="#2a2924"/></g>`;
}
// ハタ（ずんぐり、口が 大きい）。open：口の ひらき 0〜1。s＝1 で 長さ およそ 140。
function grouper(x, y, s = 1, dir = 1, { open = 0, t = 0, o = 1 } = {}) {
  const wag = Math.sin(t * 4) * 6;
  const m = open > 0.05 ? `<path d="M62 ${-4 - 12 * open}L${42 - 6 * open} 2L62 ${6 + 12 * open}Z" fill="#6b3d2a"/>` : `<path d="M62 4Q50 10 38 6" fill="none" stroke="#5a3c26" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -52 0)"><path d="M-52 0L-80 -24Q-74 0 -80 24Z" fill="${AQ.grpD}"/></g>
    <path d="M-30 -30Q0 -48 30 -32Z" fill="${AQ.grpD}"/><path d="M-20 28Q0 40 18 30Z" fill="${AQ.grpD}"/>
    <path d="M60 0Q56 -30 14 -34Q-34 -32 -54 -4Q-58 0 -54 4Q-34 32 14 32Q56 28 60 0Z" fill="${AQ.grp}" stroke="${AQ.grpD}" stroke-width="1.4"/>
    ${[[-30, -12], [-14, 8], [2, -14], [-28, 14], [10, 16], [-4, -2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="${AQ.grpD}"/>`).join('')}
    <path d="M26 -24Q16 0 26 24" fill="none" stroke="${AQ.grpD}" stroke-width="2.4"/>
    <circle cx="40" cy="-12" r="5" fill="#fff"/><circle cx="41" cy="-12" r="2.7" fill="#2a2924"/>${m}</g>`;
}
// えさ（赤い きりみ）
const bait = (x, y, s = 1, o = 1) => o <= 0 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" opacity="${clamp(o)}"><path d="M-9 -5Q0 -9 9 -5L7 5Q0 8 -7 5Z" fill="${AQ.food}" stroke="${AQ.foodD}" stroke-width="1"/><path d="M-4 -3L-2 4M3 -4L4 4" stroke="${AQ.foodD}" stroke-width="1.2"/></g>`;
// かかりの 人。(x,y)＝あしもと。dir＝1 で 右むき。arm：うでを 前に 出す 0〜1
function keeper(x, y, s = 1, dir = 1, { arm = 0, board = true } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${dir * s} ${s})">
    <rect x="-22" y="-62" width="18" height="62" rx="8" fill="#3a4a5c"/><rect x="4" y="-62" width="18" height="62" rx="8" fill="#3a4a5c"/>
    <path d="M-30 -150Q0 -164 30 -150L34 -56L-34 -56Z" fill="${AQ.keeper}" stroke="${AQ.keeperD}" stroke-width="3" stroke-linejoin="round"/>
    ${board ? `<g transform="translate(-34 -112) rotate(-8)"><rect x="-24" y="-30" width="48" height="62" rx="5" fill="#fff" stroke="#8a6238" stroke-width="4"/><path d="M-13 -12h26M-13 2h26M-13 16h16" stroke="#9aa6b0" stroke-width="3" stroke-linecap="round"/></g>` : ''}
    <g transform="translate(24 -140) rotate(${-30 - arm * 55})"><rect x="-9" y="0" width="18" height="60" rx="9" fill="${AQ.keeper}" stroke="${AQ.keeperD}" stroke-width="3"/><circle cx="0" cy="64" r="11" fill="#f6d6bd"/></g>
    <circle cx="0" cy="-186" r="34" fill="#f6d6bd"/>
    <path d="M-35 -190Q-36 -226 0 -226Q34 -226 36 -198L56 -194L56 -185L-35 -186Z" fill="${AQ.keeper}" stroke="${AQ.keeperD}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="15" cy="-176" r="4.2" fill="#2a2924"/><path d="M10 -164q8 6 15 -1" stroke="#b36a5e" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
}
// 水そう（水・光・すな・あわ）。night：夜の 海 0〜1、deck：上に かかりの 人の 足場（水面は y＝200）、floor：手前に お客さんの ゆか
function tank(t, { night = 0, deck = false, floor = true, id = 'tk' } = {}) {
  const c1 = mix(AQ.w1, AQ.night2, night), c2 = mix(AQ.w3, AQ.night1, night), top = deck ? 200 : 0;
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
  for (let i = 0; i < 5; i++) { const x = 260 + i * 390 + Math.sin(t * 0.4 + i) * 30; s += `<path d="M ${x} ${top} L ${x + 130} ${top} L ${x - 70} 900 L ${x - 280} 900 Z" fill="#fff" opacity="${0.08 * (1 - night * 0.55)}"/>`; }
  s += `<path d="M 0 800 Q 400 760 900 800 T 1920 786 L 1920 1080 L 0 1080 Z" fill="${mix(AQ.sand, '#2f3f55', night * 0.75)}"/>`;
  [[150, 806, 90, 50], [1760, 796, 110, 60], [1000, 812, 70, 34]].forEach(([x, y, rx, ry]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${mix(AQ.rock, '#22304a', night * 0.7)}"/>`; });
  [[80, 0], [1840, 1], [1100, 2]].forEach(([x, k]) => { for (let j = 0; j < 3; j++) { const sw = Math.sin(t * 1.2 + k + j) * 14; s += `<path d="M ${x + j * 26} 800 Q ${x + j * 26 + sw} 740 ${x + j * 26 - sw * 0.6} ${690 - j * 24}" fill="none" stroke="${mix('#4fae7a', '#1f4a45', night * 0.7)}" stroke-width="14" stroke-linecap="round"/>`; } });
  for (let i = 0; i < 9; i++) { const f = ((t * 0.09 + rnd(i, 31)) % 1), x = 120 + rnd(i, 32) * 1700 + Math.sin(t * 2 + i) * 8; s += `<circle cx="${x.toFixed(0)}" cy="${(790 - f * (790 - top)).toFixed(0)}" r="${5 + rnd(i, 33) * 6}" fill="none" stroke="#fff" stroke-width="3" opacity="${0.5 * (1 - night * 0.5) * Math.min(1, (1 - f) * 5)}"/>`; }
  if (deck) {
    s += `<rect width="1920" height="200" fill="${AQ.deck}"/><rect y="168" width="1920" height="32" fill="${AQ.deckD}"/>`;
    s += `<path d="M 0 200 ${Array.from({ length: 25 }, (_, i) => `q 20 ${i % 2 ? -8 : 8} 40 0 t 40 0`).join(' ')} L 1920 216 L 0 216 Z" fill="${c1}"/>`;
  }
  if (floor) s += `<rect y="846" width="1920" height="234" fill="${AQ.floor}"/><rect y="836" width="1920" height="14" fill="#56687a"/>`;
  return s;
}
// むれ（ならびかた）
const SCH = [[0, 0], [-62, -34], [-74, 36], [-136, 4], [-150, -52], [-196, 44], [-236, -10], [44, 40], [-104, -78], [30, -44]];
const school = (x, y, s, dir, t, o = {}) => SCH.slice(0, o.n || SCH.length).map(([ox, oy], i) => fish(x + ox * dir * s / 2.4, y + oy * s / 2.4 + Math.sin(t * 3 + i * 1.7) * 5, s, dir, { t: t + i, ...o })).join('');
const OPTS = [['①', 'ちいさな さかなは、サメに みえないから'], ['②', 'とうめいな かべで、わけて あるから'], ['③', 'サメに、ごはんを たっぷり あげて いるから']];

// 1. つかみ：大きな 水そう。サメの すぐ そばを 小さな 魚が およぐ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = tank(t);
    const sx = 400 + t * 22, sy = 320 + Math.sin(t * 0.8) * 12;
    const fx = 640 + t * 30, fy = 560;
    out += school(1980 - t * 48, 716, 2.0, -1, t, { col: AQ.o, colD: AQ.oD, n: 7 });
    out += shark(sx, sy, 3.6, 1, { t });
    out += school(fx, fy, 2.4, 1, t);
    out += tag(sx - 60, sy - 80, sx - 150, sy - 210, 'サメ', win(t, cue(0) + 1.6, cue(1) - 0.2, 0.3), { col: AQ.sharkD, size: 46 });
    out += tag(fx - 110, fy + 44, fx - 60, fy + 150, 'ちいさな さかな', win(t, cue(0) + 3.6, cue(1) - 0.2, 0.3), { col: AQ.yD, size: 44 });
    out += kidShow('S', t, 1740, 850, { s: 0.52, start: 0.4, n: 1, bubble: false, look: [-8, -6] });
    out += kidShow('B', t, 180, 850, { s: 0.52, start: 0.2, n: 0, look: [8, -6] });
    // 海の サメは 魚を 食べる
    const cO = win(t, cue(2) - 0.1, cue(3) - 0.2, 0.3);
    if (cO > 0) {
      const k = prog(t, cue(2) + 0.3, cueE(2) - cue(2));
      let c = card(600, 360) + `<clipPath id="hkc"><rect x="-276" y="-156" width="552" height="250" rx="18"/></clipPath><g clip-path="url(#hkc)"><rect x="-276" y="-156" width="552" height="250" fill="#2f6f95"/>`;
      c += shark(lerp(-190, -70, k), -30, 1.7, 1, { t, mouth: 'open' }) + fish(lerp(120, 250, k), -14, 2.0, 1, { t }) + fish(lerp(170, 300, k), -64, 1.8, 1, { t: t + 1, col: AQ.o, colD: AQ.oD }) + `</g>`;
      c += ctext(0, 134, 'うみの サメは さかなを たべる', { size: 36, w: 900, fill: AQ.sharkD });
      out += g(c, { x: 1500, y: 300, o: cO, s: lerp(0.94, 1, eo(cO)) });
    }
    out += pop(text(0, 0, '？', { size: 230, w: 900, fill: '#fff', extra: `stroke="${AQ.w3}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.6, 1500, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      const l1 = 'すいぞくかんの おおきな さかなは、', l2 = 'となりの ちいさな さかなを たべちゃわないの？';
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="${fit(l1, 1700, 100, 900)}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">すいぞくかんの <tspan fill="${AQ.sharkD}">おおきな さかな</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="${fit(l2, 1760, 84, 900)}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">となりの <tspan fill="${AQ.yD}">ちいさな さかな</tspan>を たべちゃわないの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(shark(-170, 0, 2.2, 1, { t }) + fish(110, 30, 2.4, 1, { t }) + fish(190, -20, 2.2, 1, { t: t + 1, col: AQ.o, colD: AQ.oD }) + text(330, -20, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 900, 780);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'ちいさな さかなが たべられないのは、どうして？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(shark(-40, 20, 1.5, 1, { t }) + fish(130, 50, 1.8, 1, { t }) + text(150, -50, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 240);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 海の サメ：夜、なかまと むれを とりかこむ。水そうでも 食べる ことが ある → くふうが いる
SCENES.push({
  id: 'wild', night: true,
  draw(t) {
    const day = eio(prog(t, cue(2) - 0.6, 0.8));
    let out = tank(t, { night: 1 - day, floor: day > 0.5 }) + topBadge(day < 0.5);
    if (day < 1) {
      let a = `<circle cx="1600" cy="-40" r="260" fill="#cfe0ff" opacity="0.16" filter="url(#glow)"/>`;
      const CXc = 960, CYc = 470, RX = 560, RY = 205;
      // まん中の むれ（その場で ゆれる）
      SCH.forEach(([ox, oy], i) => { a += fish(CXc + 70 + ox * 0.9, CYc + oy * 0.9 + Math.sin(t * 4 + i * 1.3) * 7, 2.2, 1, { t: t + i, col: i % 3 ? AQ.y : AQ.o, colD: i % 3 ? AQ.yD : AQ.oD }); });
      // サメ：まわりを ぐるぐる（進む むきに 頭）
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? prog(t, 0.2, 0.6) : prog(t, cue(1) - 0.2 + i * 0.3, 0.8); if (o <= 0) continue;
        const an = 2.6 + i * TAU / 3 + t * 0.34, x = CXc + RX * Math.cos(an), y = CYc + RY * Math.sin(an), hd = Math.atan2(RY * Math.cos(an), -RX * Math.sin(an));
        a += sharkA(x, y, 2.5, hd, { t: t + i, o });
      }
      a += lab(760, 104, 'うみ・よる', prog(t, cue(0) + 2.2, 0.3), { col: AQ.night2, size: 44 });
      a += lab(960, 770, 'シロワニ（サメの なかま）', win(t, cue(0) + 1.0, cue(1) - 0.2, 0.3), { col: '#44525c', size: 46 });
      a += lab(960, 770, 'なかまと、むれを とりかこむ', prog(t, cue(1) + 1.0, 0.3), { col: '#44525c', size: 46 });
      out += g(a, { o: 1 - day });
    }
    if (day > 0) {
      let b = lab(960, 170, 'すいそうでも、たべる ことが ある', prog(t, cue(2) + 0.6, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: AQ.grpD, size: 46 });
      const dx = (t - cue(2)) * 16;
      b += grouper(560, 480 + Math.sin(t * 1.4) * 8, 3.4, 1, { t });
      b += school(1300 + dx, 470, 2.4, 1, t, { n: 8 });
      b += pop(text(0, 0, '！', { size: 110, w: 900, fill: C.red }), t, cue(2) + 1.4, 1360 + dx, 330, { end: cue(3) - 0.2 });
      // くふうが いる
      const kO = prog(t, cue(3) + 0.3, 0.4);
      if (kO > 0) {
        b += pop(badge('おなじ すいそうで くらすには、くふうが いる', { fill: AQ.w3, size: 48, pad: 44 }), t, cue(3) + 0.3, 960, 210);
        b += chipsRow([['くふう ①', C.blueUi], ['くふう ②', C.accent], ['くふう ③', C.redUi]], t, 960, 700, { start: cue(3) + 1.6, step: 0.5, size: 46, gap: 40 });
      }
      out += g(b, { o: day });
    }
    return out;
  },
});

// 4. くふう①：きまって ごはんを あげて、食べた ようすを きろく。まんぷくの サメは おいかけない
SCENES.push({
  id: 'full',
  draw(t) {
    let out = tank(t, { deck: true }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    const KX = 700, BX = 800, BY1 = 450, S = 3.0, NOSE = 78 * S;
    const bt = i => cue(0) + d0 * (0.42 + 0.17 * i), eatT = i => bt(i) + 0.9;
    const full = clamp([0, 1, 2].reduce((a, i) => a + prog(t, eatT(i), 0.4), 0) / 3);
    const inK = eio(prog(t, cue(0) + d0 * 0.1, d0 * 0.27)), turn = t >= cue(1) - 0.4;
    const shx = turn ? BX + NOSE + (t - (cue(1) - 0.4)) * 5 : lerp(1800, BX + NOSE, inK), shy = BY1 + 6 + Math.sin(t * 1.2) * 5;
    const mo = !turn && [0, 1, 2].some(i => t > eatT(i) - 0.45 && t < eatT(i) + 0.12);
    // はやい 魚が 目の前を 通る（サメは おいかけない）
    const z1 = cue(1) + d1 * 0.28, z2 = cue(1) + d1 * 0.62;
    if (t > z1) out += school(2150 - (t - z1) * 520, 650, 2.2, -1, t, { col: AQ.b, colD: AQ.bD, n: 7 });
    if (t > z2) out += school(-120 + (t - z2) * 520, 700, 2.2, 1, t, { col: AQ.o, colD: AQ.oD, n: 6 });
    out += shark(shx, shy, S, turn ? 1 : -1, { t, mouth: mo ? 'open' : 'closed', sleepy: turn ? 1 : 0, full });
    // えさ
    for (let i = 0; i < 3; i++) { const k = prog(t, bt(i), 0.9); if (k > 0 && k < 1) out += bait(BX + Math.sin(k * 9) * 6, lerp(190, BY1 + 12, k * k), 2.6); }
    const arm = Math.max(...[0, 1, 2].map(i => win(t, bt(i) - 0.35, bt(i) + 0.35, 0.25)));
    out += keeper(KX, 196, 0.8, 1, { arm });
    out += kufuu('1', 'サメを おなか いっぱいに する', t, C.blueUi, 1320);
    // きろく
    const rO = win(t, cue(0) + d0 * 0.4, cue(1) - 0.3, 0.3);
    if (rO > 0) {
      let c = card(380, 300) + `<rect x="-60" y="-166" width="120" height="34" rx="10" fill="#8a6238"/>` + ctext(0, -96, 'きろく', { size: 44, w: 900, fill: AQ.keeperD });
      c += shark(-112, -18, 0.62, 1, {}) + ctext(-112, 34, 'サメ', { size: 30, w: 900, fill: AQ.sharkD });
      for (let i = 0; i < 3; i++) c += `<rect x="${-34 + i * 70}" y="-48" width="56" height="56" rx="10" fill="#f3efe4" stroke="#c9c2ae" stroke-width="3"/>` + g(bait(0, 0, 1.7) + g(check(1.1), { x: 8, y: 8 }), { x: -6 + i * 70, y: -20, o: prog(t, eatT(i), 0.25), s: lerp(1.5, 1, eo(prog(t, eatT(i), 0.3))) });
      c += ctext(0, 96, 'たべた ようすを かく', { size: 34, w: 900, fill: C.ink });
      out += g(c, { x: 1580, y: 450, o: rO, s: lerp(0.94, 1, eo(rO)) });
    }
    out += tag(shx + 150, shy - 30, shx + 60, 290, 'まんぷく…', prog(t, cue(1) + 0.5, 0.3) * (turn ? 1 : 0), { col: AQ.sharkD, size: 44 });
    out += lab(1560, 290, 'おいかけない', prog(t, cue(1) + d1 * 0.5, 0.3), { col: C.blueUi, size: 48 });
    out += pop(badge('ちからを むだに つかわない', { fill: C.blueUi, size: 46 }), t, cue(3) + 0.5, 900, 730);
    out += kidShow('S', t, 1740, 850, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 5. くふう②：1ぴきずつ きまった 場所で ごはん。食べた 数が わかる。小さな 魚は はなれた ところで
const signA = (x, y) => `<line x1="${x}" y1="200" x2="${x}" y2="${y}" stroke="#7a8794" stroke-width="10"/><circle cx="${x}" cy="${y}" r="52" fill="#fff" stroke="${C.blueUi}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="26" fill="${C.blueUi}"/>`;
const signB = (x, y) => `<line x1="${x}" y1="200" x2="${x}" y2="${y}" stroke="#7a8794" stroke-width="10"/><circle cx="${x}" cy="${y}" r="52" fill="#fff" stroke="${C.ochre}" stroke-width="10"/><path d="M ${x} ${y - 30} L ${x + 28} ${y + 20} L ${x - 28} ${y + 20} Z" fill="${C.yellow}" stroke="${C.ochre}" stroke-width="4" stroke-linejoin="round"/>`;
SCENES.push({
  id: 'seat',
  draw(t) {
    let out = tank(t, { deck: true }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const S = 2.7, NOSE = 78 * S, AX = 300, AY = 370, BX = 430, BY = 630;
    const aK = eio(prog(t, cue(0) + d0 * 0.2, 1.9)), bK = eio(prog(t, cue(0) + d0 * 0.34, 1.9));
    // えさ：[どちらの サメ, 落ちはじめ]
    const BT = [['A', cue(0) + d0 * 0.6], ['B', cue(0) + d0 * 0.76], ['A', cue(1) + d1 * 0.12], ['B', cue(1) + d1 * 0.36], ['A', cue(1) + d1 * 0.6]];
    const cnt = w => BT.filter(([k, st]) => k === w && t >= st + 0.75).length;
    const mo = w => BT.some(([k, st]) => k === w && t > st + 0.35 && t < st + 0.9);
    out += signA(AX, AY) + signB(BX, BY);
    // 小さな 魚の むれ：はじめは 右下、ごはんの ときは 右上の すみへ（右上へ 進む・右むき）
    const mvK = eo(prog(t, cue(2) + 0.2, 2.0));
    if (mvK > 0) out += school(lerp(2200, 1500, mvK), 390, 2.2, -1, t, { n: 9 });
    if (t > cue(2) + 0.6) for (let i = 0; i < 14; i++) { const f = ((t * 0.5 + rnd(i, 41)) % 1); out += `<circle cx="${1480 + rnd(i, 42) * 220}" cy="${216 + f * 150}" r="6" fill="${AQ.o}" opacity="${1 - f}"/>`; }
    out += shark(lerp(1850, AX + 62 + NOSE, aK), AY + Math.sin(t * 1.3) * 4, S, -1, { t, mouth: mo('A') ? 'open' : 'closed', full: cnt('A') / 3 });
    out += shark(lerp(1950, BX + 62 + NOSE, bK), BY + Math.sin(t * 1.3 + 2) * 4, S, -1, { t: t + 2, mouth: mo('B') ? 'open' : 'closed', full: cnt('B') / 3 });
    BT.forEach(([k, st]) => { const q = prog(t, st, 0.75); if (q > 0 && q < 1) out += bait((k === 'A' ? AX : BX) + 70, lerp(190, (k === 'A' ? AY : BY) + 16, q * q), 2.4); });
    out += keeper(700, 196, 0.8, -1, { arm: Math.max(...BT.map(([, st]) => win(t, st - 0.3, st + 0.3, 0.2))) });
    out += kufuu('2', '1ぴきずつ、きまった ばしょで ごはん', t, C.accent, 1300);
    out += lab(AX + 250, AY - 120, 'じぶんの ばしょ', win(t, cue(0) + d0 * 0.5, cue(1) - 0.2, 0.3), { col: C.blueUi, size: 42 });
    // 食べた 数
    const rO = win(t, cue(1) - 0.1, cue(2) - 0.2, 0.3);
    if (rO > 0) {
      let c = card(480, 260) + ctext(0, -84, 'たべた かず', { size: 40, w: 900, fill: AQ.keeperD });
      [['A', C.blueUi, -20], ['B', C.ochre, 60]].forEach(([w, col, y]) => {
        c += `<circle cx="-180" cy="${y}" r="26" fill="#fff" stroke="${col}" stroke-width="7"/>` + (w === 'A' ? `<circle cx="-180" cy="${y}" r="12" fill="${col}"/>` : `<path d="M -180 ${y - 14} L -167 ${y + 9} L -193 ${y + 9} Z" fill="${C.yellow}" stroke="${col}" stroke-width="3"/>`);
        for (let i = 0; i < 3; i++) c += `<rect x="${-130 + i * 66}" y="${y - 26}" width="52" height="52" rx="10" fill="#f3efe4" stroke="#c9c2ae" stroke-width="3"/>` + (i < cnt(w) ? bait(-104 + i * 66, y, 1.7) : '');
        c += text(96, y + 2, cnt(w) + 'こ', { size: 44, w: 900, fill: col, anchor: 'start' });
      });
      out += g(c, { x: 1250, y: 340, o: rO, s: lerp(0.94, 1, eo(rO)) });
    }
    out += lab(1130, 260, 'はなれた ところで ごはん', prog(t, cue(2) + d2 * 0.45, 0.3), { col: AQ.yD, size: 44 });
    out += kidShow('B', t, 1740, 850, { s: 0.5, start: cue(3) - 0.9, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 6. くふう③：いっしょに くらす あいてを えらぶ（ねらう あいてとは いっしょに しない・口に 入らない 大きさ）
// えものを ねらう 魚（細長い 形）。s＝1 で 長さ およそ 150
const hunter = (x, y, s = 1, dir = 1, t = 0) => `<g transform="translate(${x} ${y}) scale(${dir * s} ${s})"><g transform="rotate(${Math.sin(t * 6) * 8} -60 0)"><path d="M-60 0L-84 -18Q-78 0 -84 18Z" fill="#4f7f78"/></g><path d="M-10 -12L4 -26L14 -12Z" fill="#4f7f78"/><path d="M70 2Q40 -16 -10 -14Q-50 -12 -64 0Q-50 12 -10 14Q40 14 70 2Z" fill="#8fbdb2" stroke="#4f7f78" stroke-width="1.6"/><path d="M68 4Q52 12 34 9" fill="none" stroke="#2f4f4a" stroke-width="2"/><path d="M40 9l3 5l3 -5M49 9l3 5l3 -5M58 7l3 5l3 -5" fill="#fff"/><circle cx="46" cy="-4" r="4.4" fill="#fff"/><circle cx="47" cy="-4" r="2.5" fill="#2a2924"/><path d="M40 -11l11 3" stroke="#2f4f4a" stroke-width="2.4" stroke-linecap="round"/></g>`;
const bracketV = (x, y0, y1, col = C.red) => `<path d="M ${x - 14} ${y0} L ${x + 14} ${y0} M ${x} ${y0} L ${x} ${y1} M ${x - 14} ${y1} L ${x + 14} ${y1}" stroke="${col}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
SCENES.push({
  id: 'choose',
  draw(t) {
    let out = tank(t) + topBadge();
    const d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    out += kufuu('3', 'いっしょに くらす あいてを えらぶ', t, C.redUi, 1120);
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4), bO = prog(t, cue(2) - 0.2, 0.4);
    if (aO > 0) {
      const xk = prog(t, cue(1) + d1 * 0.55, 0.35), dv = eo(prog(t, cue(1) + d1 * 0.45, 0.5));
      let a = pop(text(0, 0, '？', { size: 150, w: 900, fill: '#fff', extra: `stroke="${AQ.w3}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, cue(0) + 0.8, 960, 260, { end: cue(1) + d1 * 0.4 });
      a += hunter(520, 470 + Math.sin(t * 1.4) * 6, 3.2, 1, t) + school(1400, 470, 2.6, -1, t, { col: AQ.b, colD: AQ.bD, n: 8 });
      a += lab(520, 640, 'さかなを ねらう ほう', prog(t, cue(1) + 0.3, 0.3), { col: '#3f6f68', size: 40 }) + lab(1350, 640, 'ねらわれる ほう', prog(t, cue(1) + 0.9, 0.3), { col: AQ.bD, size: 40 });
      a += `<line x1="960" y1="${lerp(180, 180, dv)}" x2="960" y2="${lerp(180, 800, dv)}" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="${dv > 0 ? 0.9 : 0}"/>`;
      a += g(cross(960, 450, 1.3), { o: xk }) + lab(960, 730, 'いっしょに しない', xk, { col: C.red, size: 48 });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      const GX = 430, GY = 470, GS = 4.2, op = eio(prog(t, cue(2) + d2 * 0.22, 0.6));
      const mx = GX + 62 * GS + 34, mh = (10 + 24 * op) * GS / 2;
      let b = grouper(GX, GY, GS, 1, { t, open: op });
      b += g(bracketV(mx, GY + 4 - mh, GY + 4 + mh) + '', { o: prog(t, cue(2) + d2 * 0.3, 0.3) });
      b += lab(mx + 20, GY + 4 + mh + 60, 'くちの はば', prog(t, cue(2) + d2 * 0.34, 0.3), { col: C.red, size: 38 });
      // 小さい 魚：入る／せの 高い 魚：入らない
      const s1 = prog(t, cue(2) + d2 * 0.5, 0.4), s2 = prog(t, cue(2) + d2 * 0.68, 0.4);
      b += g(fish(1010, GY + 4, 4.2, -1, { t }) + bracketV(1090, GY + 4 - 38, GY + 4 + 38, AQ.yD), { o: s1 });
      b += lab(1030, GY + 130, 'はいる', prog(t, cue(2) + d2 * 0.56, 0.3), { col: AQ.yD, size: 40 });
      const go = eio(prog(t, cue(3) + d3 * 0.5, 2.4)), tx = 1500 + go * 190, tdir = go > 0 ? 1 : -1;
      b += g(tallFish(tx, GY + 4, 4.6, tdir, { t }) + (go > 0 ? '' : bracketV(1640, GY + 4 - 120, GY + 4 + 120, AQ.oD)), { o: s2 });
      b += lab(1500, GY + 190, 'はいらない', prog(t, cue(2) + d2 * 0.78, 0.3) * (1 - prog(t, cue(3) + 0.1, 0.3)), { col: C.red, size: 44 });
      b += g(`<circle cx="${tx}" cy="${GY + 4}" r="170" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="26 16"/>`, { o: win(t, cue(3) + 0.3, cue(3) + d3 * 0.5, 0.3) });
      b += lab(1180, 250, 'くちに はいらない おおきさを えらぶ', prog(t, cue(3) + 0.5, 0.3), { col: C.redUi, size: 46 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. それでも ゼロでは ない → だから 毎日 ようすを 見る
SCENES.push({
  id: 'notzero',
  draw(t) {
    let out = tank(t, { deck: true }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    // バケツ（やすむ ところ）
    const kO = prog(t, cue(1) - 0.2, 0.4);
    out += g(`<path d="M 520 116 L 680 116 L 664 196 L 536 196 Z" fill="#bfe3ef" stroke="#5f8fa6" stroke-width="6" stroke-linejoin="round"/><rect x="512" y="106" width="176" height="16" rx="8" fill="#5f8fa6"/>`, { o: kO });
    // サメは はなれた ところで ゆっくり（その場で ゆれる）
    out += shark(1420, 640 + Math.sin(t * 1.1) * 8, 3.0, -1, { t });
    // むれ（右へ ゆっくり）
    const gx = 940 + t * 12, gy = 420, ck0 = cue(1) + d1 * 0.28;
    out += school(gx, gy, 2.4, 1, t, { n: 8 });
    [0, 3, 5, 1].forEach((j, i) => { const [ox, oy] = SCH[j]; out += pop(`<circle r="26" fill="#fff"/>` + check(1.0), t, ck0 + i * 0.35, gx + ox, gy + oy - 46); });
    // よわった 魚：おくれて ふらふら → あみで すくって バケツへ（まっすぐ 上へ）
    const wx = Math.min(600, 470 + t * 9), nt = cue(1) + d1 * 0.56, nk = eio(prog(t, nt, 0.7)), up = eio(prog(t, nt + 0.9, 1.2));
    const wy = lerp(540, 158, up) + (up > 0 ? 0 : Math.sin(t * 2.3) * 10);
    if (nk > 0) {
      const ny = lerp(160, wy, up > 0 ? 1 : nk);
      out += `<line x1="${wx + 70}" y1="60" x2="${wx + 44}" y2="${ny - 6}" stroke="#7a8794" stroke-width="9" stroke-linecap="round"/>`;
      out += `<path d="M ${wx - 52} ${ny - 6} Q ${wx} ${ny + 78} ${wx + 52} ${ny - 6}" fill="rgba(255,255,255,0.35)" stroke="#fff" stroke-width="5"/><ellipse cx="${wx}" cy="${ny - 6}" rx="52" ry="12" fill="none" stroke="#7a8794" stroke-width="8"/>`;
    }
    out += fish(wx, wy, 2.6, 1, { t, weak: 1, col: AQ.pale, colD: AQ.paleD, rot: up > 0 ? 0 : 10 + Math.sin(t * 2) * 8 });
    if (up < 0.05) out += `<path d="M ${wx + 30} ${wy - 44} q 8 -12 16 0 M ${wx + 4} ${wy - 56} q 8 -12 16 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${0.5 + 0.4 * Math.sin(t * 5)}"/>`;
    out += tag(wx - 20, wy + 34, wx + 60, 700, 'よわった さかな', win(t, cue(0) + d0 * 0.3, nt - 0.1, 0.3), { col: AQ.paleD, size: 42 });
    out += keeper(800, 196, 0.8, -1, { arm: nk > 0 ? 0.5 : 0 });
    out += g(`<rect x="${1300 - (tw('それでも、ゼロでは ない', 46, 900) + 56) / 2}" y="44" width="${tw('それでも、ゼロでは ない', 46, 900) + 56}" height="80" rx="40" fill="#fff" stroke="${AQ.sharkD}" stroke-width="5"/>` + ctext(1300, 86, 'それでも、ゼロでは ない', { size: 46, w: 900, fill: AQ.sharkD }), { o: prog(t, 0.4, 0.4) });
    out += lab(1180, 280, 'よわった さかなが、まれに…', win(t, cue(0) + d0 * 0.45, cue(1) - 0.2, 0.3), { col: AQ.sharkD, size: 44 });
    out += lab(1180, 740, 'まいにち、みんなが げんきか みて いる', prog(t, cue(1) + d1 * 0.4, 0.3), { col: AQ.keeperD, size: 44 });
    out += tag(600, 150, 420, 300, 'やすむ ところ', prog(t, nt + 2.2, 0.3), { col: '#5f8fa6', size: 40 });
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 320, NXc = -620, as = OPTS[2][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.redUi}"/>` + text(NXc, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const XS = [380, 960, 1540], ST = [2.6, cue(1) + 0.3, cue(1) + 1.6];
      [['① おなか いっぱいに する', C.blueUi], ['② きまった ばしょで ごはん', C.accent], ['③ あいてを えらぶ', C.redUi]].forEach(([s, col], i) => { a += pop(badge(s, { fill: col, size: 36 }), t, ST[i], XS[i], 530); });
      a += pop(shark(0, 0, 1.6, 1, { t, sleepy: 1, full: 1 }), t, ST[0], XS[0], 690);
      a += pop(`<line x1="-150" y1="-90" x2="-150" y2="-10" stroke="#7a8794" stroke-width="8"/><circle cx="-150" cy="0" r="34" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/><circle cx="-150" cy="0" r="16" fill="${C.blueUi}"/>` + shark(30, 4, 1.5, -1, { t }), t, ST[1], XS[1], 690);
      a += pop(grouper(-90, 0, 1.5, 1, { t }) + tallFish(110, 0, 2.4, -1, { t }), t, ST[2], XS[2], 690);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(2) - 0.2, 400, 172);
      const items = [
        [g(eyeIcon(0.3)), [['ごはんの じかんに、', cue(2)], ['サメが どこで たべるか みよう', cue(2)]], C.ink],
        [fish(0, 0, 2.4, 1, {}), [['ちいさな さかなは、', cue(3)], ['どこで たべて いるかな', cue(3)]], C.ink],
        [grouper(0, 0, 0.62, 1, { open: 1 }), [['おおきな さかなの くちと、ちいさな', cue(4)], ['さかなの からだの たかさを くらべよう', cue(4)]], C.ink],
        [warnIcon(0.5), [['すいそうの ガラスは、', cue(5)], ['たたかない', cue(5)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 950, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      b += g(text(188, 306 + 86, '（じかんは、すいぞくかんの あんないで たしかめよう）', { size: 28, w: 700, anchor: 'start', fill: C.muted }), { o: prog(t, cue(2) + 1.0, 0.35) * (1 - prog(t, cue(3) - 0.3, 0.3)) });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      const water = `<rect x="-300" y="-190" width="600" height="380" fill="${AQ.w2}"/><rect x="-300" y="150" width="600" height="40" fill="${AQ.sand}"/>`;
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① サメは どこで 食べる？
      const p1 = ph(cue(2) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        let q = water + `<line x1="-200" y1="-190" x2="-200" y2="-40" stroke="#7a8794" stroke-width="8"/><circle cx="-200" cy="-30" r="36" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/><circle cx="-200" cy="-30" r="17" fill="${C.blueUi}"/>`;
        q += shark(10, -22 + Math.sin(t * 1.4) * 4, 1.9, -1, { t, mouth: Math.sin(t * 3) > 0.3 ? 'open' : 'closed' });
        const f = (t * 0.7) % 1; q += bait(-156, lerp(-190, -16, f * f), 1.9, 1 - f * 0.3);
        q += ctext(150, 120, 'どこで たべる？', { size: 36, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② 小さな 魚は どこで？
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = water + shark(-170, 60, 1.3, -1, { t, sleepy: 1, full: 1 });
        for (let i = 0; i < 10; i++) { const f = ((t * 0.5 + rnd(i, 51)) % 1); q += `<circle cx="${90 + rnd(i, 52) * 170}" cy="${-190 + f * 110}" r="5" fill="${AQ.o}" opacity="${1 - f}"/>`; }
        q += school(214, -70, 1.7, 1, t, { n: 7 });
        q += `<ellipse cx="170" cy="-76" rx="${134 + Math.sin(t * 5) * 3}" ry="${88 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/>`;
        q += ctext(-150, -130, 'はなれた', { size: 34, w: 900, fill: '#fff' }) + ctext(-150, -88, 'すみで？', { size: 34, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ 口と 体の 高さ
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = water + grouper(-150, -10, 2.3, 1, { t, open: 1 }) + bracketV(18, -10 + 4 - 37, -10 + 4 + 37);
        q += tallFish(170, -10, 2.9, -1, { t }) + bracketV(260, -10 - 75, -10 + 75, AQ.oD);
        q += ctext(0, 128, 'くちに はいりそう？', { size: 36, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ ガラスを たたかない
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        let q = water + school(-90, -40, 1.8, 1, t, { n: 7 }) + shark(60, 70, 1.2, 1, { t });
        q += `<rect x="-300" y="-190" width="600" height="380" fill="#fff" opacity="0.12"/><path d="M -240 -150 L -120 -150 L -260 -10 Z" fill="#fff" opacity="0.2"/>`;
        const kn = Math.abs(Math.sin(t * 6)) * 10;
        q += `<g transform="translate(${200 - kn} 30) rotate(-20)"><rect x="-40" y="-36" width="80" height="72" rx="30" fill="#f6d6bd" stroke="#ecc0a2" stroke-width="5"/><path d="M -22 -30 L -22 22 M -2 -32 L -2 24 M 18 -30 L 18 22" stroke="#ecc0a2" stroke-width="4" stroke-linecap="round"/></g>`;
        q += `<path d="M 130 -30 l -22 -14 M 126 4 l -26 0 M 130 36 l -22 14" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" opacity="${0.4 + 0.5 * Math.abs(Math.sin(t * 6))}"/>`;
        q += g(noSign(84), { x: 190, y: 26 });
        q += ctext(-120, 126, 'たたかない', { size: 40, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(2) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 846, { s: 0.62, start: cue(2) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「すいぞくかんの おおきな さかな」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
