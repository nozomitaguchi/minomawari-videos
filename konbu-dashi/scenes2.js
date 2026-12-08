// みのまわり図鑑 動画「こんぶは、どうして うみの なかで だしを ださないの？」（こんぶの だし）
// 出どころ：everyday-trivia trivia/konbu-dashi.md（絵の見本：assets/figures-konbu.js）
// 色の約束：いきた こんぶ＝こげちゃみどり、ほした こんぶ＝くろっぽい、うまみの つぶ＝オレンジ、まく（さいぼうまく）＝みどり、かべ（さいぼうへき）＝ちゃいろ、だし＝うすい きいろ、うみ＝みずいろ

// ---------- こんぶの道具 ----------
const KD = {
  kelp: '#7a6a35', kelpL: '#93834a', kelpD: '#4f431c', dry: '#45443a', dryL: '#6e6c58', dryD: '#2a2922',
  um: '#f29a3c', umD: '#c06a1a', mem: '#2e9a6a', memD: '#1f7550', memIn: '#eaf6ee', wall: '#b0835a', wallIn: '#f6efe0',
  sea0: '#8fd0ea', sea1: '#4a9fd0', sea2: '#2a6ca3', sand: '#ead9b0', sandD: '#d6c08f',
  dashi: '#f4e3a1', dashiD: '#dcc264', water: '#e4f3f8', glass: '#8fb3c6',
  beet: '#9c2f66', beetL: '#ecc6d8', stone: '#cfccc2', stoneD: '#9a988f', sun: '#f6b93a', gray: '#6b6a62',
};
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
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -30 L 32 26 L -32 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 34, w: 900 }) + `</g>`;
// ギザギザの ふちの ことば（キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;

// ゆれる こんぶ（ねもと x, y から 上へ のびる。ph を 時間で うごかすと ゆれる。ねもとは うごかない）
function blade(x, y, len, w = 90, sway = 50, ph = 0, col = KD.kelp) {
  const n = 14, L = [], R = [], M = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, yy = y - len * k, cx = x + sway * k * Math.sin(k * 3.2 + ph);
    let ww = w * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.2))) / 2;
    if (i === 0) ww = w * 0.12; if (i === n) ww *= 0.45;
    L.push([cx - ww, yy]); R.push([cx + ww, yy]); M.push([cx, yy]);
  }
  const P = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
  return `<path d="M ${P(L.concat(R.reverse()))} Z" fill="${col}" stroke="${KD.kelpD}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M ${P(M.slice(1, n))}" fill="none" stroke="${KD.kelpD}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`;
}
// ほした こんぶ（よこながの いた。まん中が 0,0）
const driedK = (w, h, col = KD.dry, ln = KD.dryD, hi = KD.dryL) =>
  `<path d="M ${-w / 2} ${-h / 2 + 6} q ${w * 0.25} -12 ${w * 0.5} 0 t ${w * 0.5} 0 v ${h - 12} q ${-w * 0.25} 12 ${-w * 0.5} 0 t ${-w * 0.5} 0 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M ${-w / 2 + 16} ${-h * 0.06} q ${w * 0.3} -9 ${w - 32} 0" fill="none" stroke="${hi}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`;
// うまみの つぶ
const udot = (x, y, r = 14, o = 1) => `<g opacity="${o}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${KD.um}" stroke="${KD.umD}" stroke-width="${(r * 0.22).toFixed(1)}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="#fff" opacity="0.65"/></g>`;
// さいぼう（まん中が 0,0）。そとがわの ちゃいろ＝かべ、うちがわの みどり＝まく。brk: 0=まくが つながって いる → 1=とぎれて いる
function cellK(w, h, { brk = 0, glow = 0, inFill = KD.memIn } = {}) {
  const m = Math.min(w, h) * 0.075, mw = w - 2 * m, mh = h - 2 * m, sw = Math.max(5, Math.min(w, h) * 0.028);
  const R = `x="${-mw / 2}" y="${-mh / 2}" width="${mw}" height="${mh}" rx="${m * 1.2}"`;
  let o = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${m * 1.7}" fill="${KD.wallIn}" stroke="${KD.wall}" stroke-width="${sw * 1.3}"/>`;
  o += `<rect ${R} fill="${inFill}" opacity="${1 - brk * 0.65}"/>`;
  if (glow > 0) o += `<rect ${R} fill="none" stroke="${KD.mem}" stroke-width="${sw * 3.4}" opacity="${0.4 * glow}" filter="url(#soft)"/>`;
  if (brk < 1) o += `<rect ${R} fill="none" stroke="${KD.mem}" stroke-width="${sw}" opacity="${1 - brk}"/>`;
  if (brk > 0) o += `<rect ${R} fill="none" stroke="${KD.mem}" stroke-width="${sw}" stroke-dasharray="${sw * 3.6} ${sw * 4.4}" stroke-linecap="round" opacity="${brk}"/>`;
  return o;
}
// はねかえる うごき（-L/2 〜 L/2 を いったりきたり）
const tri = (p, L) => { const q = ((p + L / 2) % (2 * L) + 2 * L) % (2 * L); return (q < L ? q : 2 * L - q) - L / 2; };
// さいぼうの 中の うまみの つぶ。bounce: まくに あたって はねかえる。leak: 0=ぜんぶ 中 → 1=そとへ とけだす
function cellDots(w, h, t, { n = 8, r = 14, leak = 0, seed = 0, reach = 240, bounce = 0, o = 1 } = {}) {
  const m = Math.min(w, h) * 0.075, iw = w - 2 * m - r * 3.4, ih = h - 2 * m - r * 3.4;
  const cols = Math.ceil(Math.sqrt(n * iw / ih)), rows = Math.ceil(n / cols);
  let out = '';
  for (let i = 0; i < n; i++) {
    const hx = -iw / 2 + (i % cols + 0.5) * iw / cols + (rnd(i, seed + 1) - 0.5) * iw / cols * 0.4;
    const hy = -ih / 2 + (Math.floor(i / cols) + 0.5) * ih / rows + (rnd(i, seed + 2) - 0.5) * ih / rows * 0.4;
    let x, y;
    if (bounce) {
      x = tri(hx + (rnd(i, seed + 7) - 0.5) * 300 * bounce * t + (rnd(i, seed + 7) < 0.5 ? -60 : 60) * bounce * t, iw);
      y = tri(hy + (rnd(i, seed + 8) - 0.5) * 240 * bounce * t + (rnd(i, seed + 8) < 0.5 ? -50 : 50) * bounce * t, ih);
    } else {
      x = hx + Math.sin(t * (1.1 + rnd(i, seed + 3)) + i * 2.3) * 8; y = hy + Math.cos(t * (0.9 + rnd(i, seed + 4)) + i * 1.7) * 8;
    }
    if (leak > 0) {
      // 左右の かべを ぬけて、よこへ ひろがる（上下の ラベルに かさならない ように）
      const k = eio(clamp((leak - (i / n) * 0.55) / 0.45)), a = (i % 2 ? Math.PI : 0) + (rnd(i, seed + 5) - 0.5) * 1.7;
      const tx = Math.cos(a) * (w / 2 + 60 + rnd(i, seed + 6) * reach), ty = Math.sin(a) * (h / 2 - 10 + rnd(i, seed + 9) * 50);
      x = lerp(x, tx + Math.sin(t * 0.8 + i) * 10, k); y = lerp(y, ty + Math.cos(t * 0.7 + i * 2) * 8, k);
    }
    out += udot(x, y, r, o);
  }
  return out;
}
// コップ（そこの まん中が 0,0）。[なかみ（うしろ）, ガラス（まえ）]
function cupK(w, h, liq, lv = 0.8) {
  const ins = w * 0.09, hw = y => w / 2 - ins * (y + h) / h, ly = -h * lv;
  const back = `<path d="M ${-w / 2} ${-h} L ${-hw(0)} 0 L ${hw(0)} 0 L ${w / 2} ${-h} Z" fill="#f2f9fc" opacity="0.7"/>` +
    `<path d="M ${-hw(ly)} ${ly} L ${hw(ly)} ${ly} L ${hw(0)} 0 L ${-hw(0)} 0 Z" fill="${liq}"/>`;
  const front = `<path d="M ${-hw(ly) + 6} ${ly} L ${hw(ly) - 6} ${ly}" stroke="#fff" stroke-width="${Math.max(3, w * 0.014)}" opacity="0.8"/>` +
    `<path d="M ${-w / 2} ${-h} L ${-hw(0)} 0 L ${hw(0)} 0 L ${w / 2} ${-h}" fill="none" stroke="${KD.glass}" stroke-width="${Math.max(6, w * 0.032)}" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M ${-w / 2 + w * 0.1} ${-h * 0.88} L ${-hw(0) + w * 0.075} ${-h * 0.2}" stroke="#fff" stroke-width="${Math.max(5, w * 0.03)}" stroke-linecap="round" opacity="0.75"/>`;
  return [back, front];
}
// さかな（dir=1 で 右むき。あたまが すすむ ほうを むく）
const fishK = (x, y, s = 1, col = '#f6a94a', dir = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * dir} ${s})"><path d="M -30 0 L -62 -20 L -62 20 Z" fill="${col}"/><ellipse rx="40" ry="20" fill="${col}"/><path d="M -8 -17 Q 4 -36 18 -16 Z" fill="${col}"/><circle cx="20" cy="-5" r="5" fill="${C.ink}"/></g>`;
// うみの なか（1920×1080 ぜんたい）
const KELPS = [[170, 560, 92, 46, 0.0], [410, 700, 104, 60, 1.3], [670, 600, 96, 50, 2.4], [940, 740, 108, 64, 0.7], [1210, 620, 96, 52, 3.1], [1470, 720, 104, 60, 1.9], [1730, 580, 92, 48, 4.0]];
function seaScene(t, id, { kelps = KELPS, floor = 880, fish = [[0, 300, 1, '#f6a94a'], [900, 500, 0.8, '#f4d35e'], [1500, 220, 0.7, '#f28f7c']] } = {}) {
  let o = `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${KD.sea0}"/><stop offset="1" stop-color="${KD.sea1}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 5; i++) { const x = 260 + i * 400 + Math.sin(t * 0.5 + i) * 40; o += `<path d="M ${x} 0 L ${x + 150} 0 L ${x - 250} 1080 L ${x - 480} 1080 Z" fill="#fff" opacity="${0.08 + 0.03 * Math.sin(t * 0.9 + i * 2)}"/>`; }
  fish.forEach(([x0, y, s, col], i) => { o += fishK((x0 + t * (60 + i * 14)) % 2300 - 190, y + Math.sin(t * 1.4 + i * 2) * 14, s, col, 1); });
  for (let i = 0; i < 14; i++) { const y = 900 - ((t * (46 + (i % 4) * 9) + i * 131) % 900); o += `<circle cx="${(120 + i * 133 + Math.sin(t * 1.3 + i) * 12).toFixed(1)}" cy="${y.toFixed(1)}" r="${5 + (i % 3) * 3}" fill="none" stroke="#fff" stroke-width="3" opacity="0.5"/>`; }
  kelps.forEach(([x, len, w, sway, ph]) => { o += blade(x, floor - 8, len, w, sway, t * 1.5 + ph); });
  o += `<path d="M 0 ${floor} Q 480 ${floor - 46} 960 ${floor - 8} T 1920 ${floor - 20} L 1920 1080 L 0 1080 Z" fill="${KD.sand}"/>`;
  for (let i = 0; i < 10; i++) o += `<ellipse cx="${100 + i * 190 + rnd(i, 31) * 60}" cy="${floor + 40 + rnd(i, 32) * 120}" rx="${16 + rnd(i, 33) * 14}" ry="8" fill="${KD.sandD}" opacity="0.7"/>`;
  return o;
}
// とけい（まん中が 0,0）。frac: 1しゅうの うち すすんだ わりあい
function clockK(r, frac) {
  const a = frac * Math.PI * 2, x = Math.sin(a) * r * 0.86, y = -Math.cos(a) * r * 0.86;
  let o = `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="${r * 0.09}"/>`;
  if (frac > 0.002) o += `<path d="M 0 0 L 0 ${-r * 0.86} A ${r * 0.86} ${r * 0.86} 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z" fill="${KD.um}" opacity="0.55"/>`;
  for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; o += `<line x1="${(Math.sin(b) * r * 0.74).toFixed(1)}" y1="${(-Math.cos(b) * r * 0.74).toFixed(1)}" x2="${(Math.sin(b) * r * 0.88).toFixed(1)}" y2="${(-Math.cos(b) * r * 0.88).toFixed(1)}" stroke="${C.ink}" stroke-width="${r * 0.05}" stroke-linecap="round"/>`; }
  o += `<line x1="0" y1="0" x2="${(x * 0.9).toFixed(1)}" y2="${(y * 0.9).toFixed(1)}" stroke="${C.redUi}" stroke-width="${r * 0.08}" stroke-linecap="round"/><circle r="${r * 0.08}" fill="${C.ink}"/>`;
  return o;
}
// はさみ
const scissorsK = (s = 1) => {
  const half = a => `<g transform="rotate(${a})"><rect x="-9" y="-130" width="18" height="150" rx="9" fill="#c3ccd3" stroke="#6f7a83" stroke-width="4"/><circle cx="0" cy="52" r="30" fill="none" stroke="${C.redUi}" stroke-width="15"/></g>`;
  return `<g transform="scale(${s})">${half(-20)}${half(20)}<circle r="8" fill="#6f7a83"/></g>`;
};
// ビーツ（あかい ねの やさい）
const beetK = (s = 1) => `<g transform="scale(${s})"><path d="M -8 -70 Q -56 -150 -34 -196 Q -4 -150 0 -72 Z" fill="#4f9a55"/><path d="M 4 -72 Q 8 -176 44 -206 Q 56 -150 12 -70 Z" fill="#5fae5f"/>
  <path d="M -4 -70 L -16 -150 M 6 -70 L 30 -164" stroke="${KD.beet}" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M 0 -78 C 70 -84 96 -30 80 20 C 64 64 24 84 0 128 C -24 84 -64 64 -80 20 C -96 -30 -70 -84 0 -78 Z" fill="${KD.beet}"/>
  <path d="M -52 -24 Q -34 -54 -4 -58" fill="none" stroke="#fff" stroke-width="9" opacity="0.35" stroke-linecap="round"/></g>`;
// ゆげ・ねつの なみせん
const wavy = (x, y, len, t, col, w = 7, o = 1) => { let d = `M ${x} ${y}`; for (let i = 1; i <= 6; i++) d += ` L ${(x + Math.sin(i * 1.3 + t * 3) * 12).toFixed(1)} ${(y - len * i / 6).toFixed(1)}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`; };

const OPTS = [['①', 'うみの みずが、つめたすぎるから'], ['②', 'こんぶが いきて いて、うまみを しまって いるから'], ['③', 'うみの しおが、だしを けして しまうから']];

// 1. つかみ：うみの なかの こんぶ と、コップの ほした こんぶ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const sp = eio(prog(t, cue(1) - 0.7, 1.0)), sc = lerp(1, 870 / 1920, sp);
    // うみ（はじめは 画面いっぱい → 左の わくへ）
    out += `<clipPath id="hkc"><rect width="1920" height="1080" rx="${lerp(0, 70, sp)}"/></clipPath>`;
    out += `<g transform="translate(${lerp(0, 60, sp)} ${lerp(0, 130, sp)}) scale(${sc})"><g clip-path="url(#hkc)">${seaScene(t, 'hk')}</g></g>`;
    out += g(topBadge(), { o: sp });
    if (sp > 0) {
      out += lab(495, 190, 'うみの なか', prog(t, cue(1) + 0.1, 0.3), { col: KD.sea2, size: 40 });
      // コップの みずに ほした こんぶ
      const hz = eo(prog(t, cue(1) + 1.6, 3.2)), dk = eo(prog(t, cue(1) + 0.4, 0.7));
      let c = `<rect x="990" y="130" width="870" height="489" rx="32" fill="#fff3dc"/><path d="M 990 566 H 1860 V 587 Q 1860 619 1828 619 H 1022 Q 990 619 990 587 Z" fill="#e2c08f"/>`;
      const [cb, cf] = cupK(290, 320, mix(KD.water, KD.dashi, hz), 0.8);
      let cup = cb + `<ellipse cx="0" cy="-112" rx="${80 + 40 * hz}" ry="${50 + 34 * hz}" fill="${KD.dashiD}" opacity="${0.5 * hz * (0.85 + 0.15 * Math.sin(t * 2))}" filter="url(#soft)"/>`;
      cup += g(driedK(170, 54), { x: 0, y: lerp(-400, -112, dk), r: -8, o: prog(t, cue(1) + 0.4, 0.15) }) + cf;
      c += g(cup, { x: 1330, y: 585 });
      out += g(c, { o: prog(t, cue(1) - 0.2, 0.4) });
      out += lab(1425, 190, 'ほした こんぶ ＋ みず', prog(t, cue(1) + 0.3, 0.3), { col: C.ochre, size: 40 });
      out += pop(badge('だしが でる', { fill: C.accent, size: 42 }), t, cue(1) + 3.4, 1660, 400);
      out += pop(badge('だしは でない', { fill: KD.gray, size: 42 }), t, cue(3) + 1.6, 495, 560);
    }
    // こどもたち
    out += kidShow('B', t, 740, 850, { s: 0.48, start: cue(2) - 0.6, n: 1, bubble: false, look: [-6, -8] });
    out += kidShow('S', t, 880, 850, { s: 0.48, start: cue(2) - 0.8, n: 0, bubble: false, look: [-6, -8] });
    out += talkBubble('S', 1310, 700, 880 + 46, 850 - 360 * 0.48 + 6, 44);
    out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), t, cue(4) + 0.6, 1180, 735);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${KD.kelp}">こんぶ</tspan>は、どうして うみの なかで</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.ochre}">だし</tspan>を ださないの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const [ib, ifr] = cupK(150, 170, KD.dashi, 0.8);
      const ic = g(blade(0, 90, 200, 50, 22, t * 1.5) + blade(-70, 90, 150, 42, 18, t * 1.5 + 1.5), { x: -150 }) + text(0, 10, '？', { size: 90, w: 900, fill: C.ochre }) + g(ib + g(driedK(90, 30), { y: -60, r: -8 }) + ifr, { x: 160, y: 90 });
      out += pop(ic, t, t0 + 1.8, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 72, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // 小さな え：うみの こんぶと「？」
    const ic = `<rect x="-110" y="-130" width="220" height="250" rx="28" fill="${KD.sea0}"/>` + blade(-40, 110, 190, 46, 20, t * 1.5) + blade(40, 110, 150, 40, 16, t * 1.5 + 2) + `<path d="M -110 96 H 110 V 92 Q 110 120 82 120 H -82 Q -110 120 -110 92 Z" fill="${KD.sand}"/>` + text(150, -110, '？', { size: 100, w: 900, fill: C.ochre });
    out += pop(ic, t, cue(0) + 0.6, 1650, 310);
    out += kidShow('B', t, 1740, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 600, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うまみの しょうたいは「グルタミンさん」（1908ねん、いけだ きくなえ）
const potK = t => {
  let o = '';
  for (let i = 0; i < 3; i++) o += wavy(-60 + i * 60, -84, 90, t + i, '#b9c2c9', 8, 0.5 + 0.3 * Math.sin(t * 2 + i));
  o += `<path d="M -150 -30 H -122 M 122 -30 H 150" stroke="#6f7a83" stroke-width="16" stroke-linecap="round"/>`;
  o += `<path d="M -124 -66 H 124 L 110 74 Q 106 94 86 94 H -86 Q -106 94 -110 74 Z" fill="#c9d1d7" stroke="#6f7a83" stroke-width="7" stroke-linejoin="round"/>`;
  o += `<path d="M -112 -50 H 112 L 108 -14 H -108 Z" fill="${KD.dashi}"/>` + g(driedK(120, 22), { x: 10, y: -34, r: 4 });
  for (let i = 0; i < 4; i++) o += `<path d="M ${-66 + i * 44} 134 q -16 -22 0 -40 q 16 18 0 40 Z" fill="${i % 2 ? '#f6b93a' : '#f08a24'}" transform="translate(0 ${Math.sin(t * 9 + i) * 3})"/>`;
  return o;
};
SCENES.push({
  id: 'ikeda',
  draw(t) {
    let out = paperBg() + topBadge();
    const d2 = cueE(2) - cue(2), mv = eio(prog(t, cue(2) - 0.5, 0.9));
    // ほした こんぶ（はじめは まん中に 大きく → 左へ よって たば に なる）
    const kx = lerp(960, 330, mv), ky = lerp(450, 420, mv), ks = lerp(2.3, 1.2, mv);
    let k = '';
    [3, 2, 1].forEach(i => { k += g(driedK(360, 84), { x: (i % 2 ? 12 : -10) * mv, y: -i * 40 * mv + 60 * mv, o: mv }); });
    k += g(driedK(360, 84), { y: 60 * mv });
    // うまみの きらきら
    const gl = win(t, cue(0) + 0.6, cue(2) - 0.6, 0.4);
    for (let i = 0; i < 6; i++) k += g(udot(0, 0, 9), { x: -130 + i * 52, y: (i % 2 ? 14 : -12), o: gl * (0.55 + 0.45 * Math.sin(t * 4 + i * 1.7)) });
    out += pop(g(k, { s: ks }), t, 0.3, kx, ky);
    out += burst(960, 250, 'うまみ', t, cue(0) + 1.5, { col: KD.umD, size: 72, end: cue(1) - 0.1 });
    out += g(text(0, 0, 'こんぶの おいしさの もと', { size: 50, w: 900 }), { x: 960, y: 690, o: win(t, cue(0) + 0.5, cue(1) - 0.1, 0.3) });
    // 1908ねん いけだ きくなえさん
    out += pop(badge('1908ねん', { fill: C.ochre, size: 44 }), t, cue(1) + 0.2, 640, 190);
    out += g(text(0, 0, 'いけだ きくなえさん', { size: 60, w: 900, anchor: 'start' }), { x: 800, y: 192, o: prog(t, cue(1) + 1.0, 0.4) });
    out += g(text(0, 0, 'こんぶから、うまみの しょうたいを みつけた', { size: 48, w: 900 }), { x: 960, y: 690, o: win(t, cue(1) + 2.6, cue(2) - 0.4, 0.3) });
    // 12キロ → にだす → 30グラム
    out += lab(330, 620, 'ほした こんぶ 12キロ', prog(t, cue(2) + 0.3, 0.3), { size: 40 });
    const pS = cue(2) + d2 * 0.34, dS = cue(2) + d2 * 0.62;
    out += g(arrow2(580, 430, 720, 430, C.ochre, 14), { o: prog(t, pS - 0.3, 0.3) });
    out += pop(potK(t), t, pS, 960, 420, { s: 1.25 });
    out += lab(960, 620, 'みずで にだす', prog(t, pS + 0.4, 0.3), { size: 40 });
    out += g(arrow2(1200, 430, 1340, 430, C.ochre, 14), { o: prog(t, dS - 0.3, 0.3) });
    let dish = `<ellipse cx="0" cy="40" rx="150" ry="40" fill="#fff" stroke="#9aa3ab" stroke-width="6"/><ellipse cx="0" cy="34" rx="104" ry="24" fill="#eef1f3"/>`;
    [[-50, 20], [-10, 6], [34, 18], [10, 30], [-30, 36], [56, 34], [-66, 38]].forEach(([x, y], i) => { dish += pop(`<path d="M 0 -20 L 14 0 L 0 20 L -14 0 Z" fill="#fff" stroke="#8d969d" stroke-width="4" stroke-linejoin="round"/>`, t, dS + 0.3 + i * 0.12, x, y); });
    out += pop(dish, t, dS, 1590, 420, { s: 1.25 });
    out += lab(1590, 620, 'うまみの もと 30グラム', prog(t, dS + 0.6, 0.3), { size: 40, col: KD.umD });
    // グルタミンさん
    out += burst(960, 760, '「グルタミンさん」', t, cue(3) + 0.3, { col: KD.umD, size: 64 });
    out += pop(udot(0, 0, 26), t, cue(3) + 0.7, 560, 760) + pop(udot(0, 0, 26), t, cue(3) + 0.85, 1360, 760);
    return out;
  },
});

// 4. こんぶを 大きく して みる：さいぼう（ちいさな へや）と うすい まく
SCENES.push({
  id: 'cell',
  draw(t) {
    let out = paperBg() + topBadge();
    // こんぶ（ひだり）
    out += pop(driedK(520, 150, KD.kelp, KD.kelpD, KD.kelpL), t, 0.2, 350, 470);
    out += lab(250, 330, 'こんぶ', prog(t, 0.5, 0.3), { col: KD.kelpD });
    // ルーペ
    const lk = eio(prog(t, cue(0) + 0.5, 1.0));
    const zk = prog(t, cue(1) - 0.3, 0.5);
    out += g(`<path d="M 448 398 L 780 290 M 448 542 L 780 600" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 12" fill="none"/>`, { o: zk });
    out += g(lensIcon(), { x: lerp(150, 400, lk), y: lerp(760, 470, lk), s: 0.9, o: prog(t, cue(0) + 0.4, 0.3) });
    // 大きく した ところ
    if (zk > 0) {
      let p = `<rect x="780" y="180" width="1020" height="620" rx="36" fill="#fbf6ea" stroke="${C.ink}" stroke-width="5"/>`;
      const gl = t > cue(2) + 2.2 ? 0.6 + 0.4 * Math.sin(t * 5) : 0, dO = prog(t, cue(2) + 0.3, 0.5);
      for (let i = 0; i < 6; i++) {
        const cx = 970 + (i % 3) * 320, cy = 345 + Math.floor(i / 3) * 290, k = back(prog(t, cue(1) + 0.2 + i * 0.22, 0.45));
        p += g(cellK(300, 270, { glow: gl }) + (dO > 0 ? cellDots(300, 270, t, { n: 5, r: 15, seed: i * 3, o: dO }) : ''), { x: cx, y: cy, s: Math.max(k, 0.001), o: prog(t, cue(1) + 0.2 + i * 0.22, 0.2) });
      }
      out += g(p, { o: zk });
      out += pop(badge('さいぼう（ちいさな へや）', { fill: C.blueUi, size: 40 }), t, cue(1) + 1.6, 1290, 140);
      out += tag(840, 640, 590, 700, 'うすい まく', prog(t, cue(2) + 2.0, 0.3), { col: KD.memD });
      out += tag(928, 700, 480, 778, 'グルタミンさん', prog(t, cue(2) + 0.7, 0.3), { col: KD.umD });
    }
    return out;
  },
});

// 5. まくは「とじこめやく」。ビーツの いろも、まくが こわれると そとへ
SCENES.push({
  id: 'beet',
  draw(t) {
    let out = paperBg() + topBadge();
    // A：まくが つぶを とじこめる
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(cellK(680, 470, { glow: 0.6 + 0.4 * Math.sin(t * 4) }) + cellDots(680, 470, t, { n: 10, r: 19, bounce: 1, seed: 4 }), t, 0.2, 960, 500);
      a += pop(badge('まく ＝ とじこめやく', { fill: KD.memD, size: 50, pad: 40 }), t, cue(0) + 1.4, 960, 180);
      a += g(text(0, 0, 'そと', { size: 44, w: 900, fill: C.muted }), { x: 1420, y: 330, o: prog(t, cue(0) + 0.6, 0.3) });
      a += g(text(0, 0, 'そと', { size: 44, w: 900, fill: C.muted }), { x: 500, y: 330, o: prog(t, cue(0) + 0.6, 0.3) });
      out += g(a, { o: aO });
    }
    // B：ビーツ
    const bO = prog(t, cue(1) - 0.3, 0.4);
    if (bO > 0) {
      const d1 = cueE(1) - cue(1);
      let b = pop(beetK(1.25), t, cue(1) - 0.1, 200, 470) + lab(200, 690, 'ビーツ', prog(t, cue(1) + 0.3, 0.3), { col: KD.beet });
      // いきて いる とき
      let A = `<rect x="-290" y="-250" width="580" height="500" rx="30" fill="${KD.water}"/>` + cellK(380, 320, { inFill: KD.beetL, glow: t > cue(1) + d1 * 0.55 ? 0.5 + 0.5 * Math.sin(t * 5) : 0 });
      A += `<ellipse cx="${Math.sin(t * 1.2) * 8}" cy="${Math.cos(t * 1.5) * 6}" rx="${112 + Math.sin(t * 2) * 6}" ry="${86 + Math.cos(t * 2.3) * 5}" fill="${KD.beet}"/>`;
      b += pop(A, t, cue(1) + 0.4, 700, 470);
      b += lab(700, 180, 'まくが はたらく', prog(t, cue(1) + d1 * 0.45, 0.3), { col: KD.memD });
      b += g(text(0, 0, 'いろは なかに いる', { size: 46, w: 900, fill: KD.beet }), { x: 700, y: 772, o: prog(t, cue(1) + d1 * 0.7, 0.3) });
      // ねつで まくが こわれた とき
      const bk = prog(t, cue(2) + 1.0, 1.2), lk = eo(prog(t, cue(2) + 2.0, 3.2));
      let B = `<rect x="-290" y="-250" width="580" height="500" rx="30" fill="${mix(KD.water, KD.beetL, lk)}"/>`;
      for (let i = 0; i < 3; i++) B += wavy(-230 + i * 34, 210, 110, t + i, C.red, 8, bk * (0.5 + 0.4 * Math.sin(t * 3 + i)));
      B += cellK(380, 320, { inFill: KD.beetL, brk: bk });
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, f = (lk * 1.4 + i * 0.13) % 1, r = 60 + f * 190; B += `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r * 0.82).toFixed(1)}" r="${20 + f * 16}" fill="${KD.beet}" opacity="${lk > 0 ? 0.5 * (1 - f) * Math.min(1, lk * 4) : 0}"/>`; }
      B += `<ellipse cx="0" cy="0" rx="${lerp(112, 62, lk)}" ry="${lerp(86, 48, lk)}" fill="${KD.beet}" opacity="${lerp(1, 0.75, lk)}"/>`;
      b += g(arrow2(1010, 470, 1100, 470, C.ochre, 14), { o: prog(t, cue(2) - 0.3, 0.3) });
      b += pop(B, t, cue(2) - 0.2, 1450, 470);
      b += lab(1450, 180, 'ねつで まくが こわれる', prog(t, cue(2) + 1.0, 0.3), { col: C.redUi });
      b += g(text(0, 0, 'いろが そとへ でる', { size: 46, w: 900, fill: KD.beet }), { x: 1450, y: 772, o: prog(t, cue(2) + 2.6, 0.3) });
      b += tag(1450, 312, 1450, 264, 'かべは いろを とめない', prog(t, cue(2) + 3.6, 0.3), { col: KD.wall, size: 32 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. うみの なかの こんぶは いきて いる：まくが つぶを とじこめる
SCENES.push({
  id: 'alive',
  draw(t) {
    const KL = [[130, 600, 96, 50, 0], [330, 720, 108, 60, 1.4], [540, 620, 96, 52, 2.6]];
    let out = seaScene(t, 'al', { kelps: KL, fish: [[300, 130, 0.7, '#f4d35e']] }) + topBadge();
    out += pop(badge('いきて いる', { fill: C.accent, size: 52, pad: 40 }), t, cue(0) + 0.9, 330, 180);
    // 大きく して みる
    const zk = prog(t, cue(1) - 0.3, 0.5);
    if (zk > 0) {
      const bx = 330 + 60 * 0.42 * Math.sin(0.42 * 3.2 + t * 1.5 + 1.4), by = 872 - 720 * 0.42;
      out += g(`<path d="M ${bx + 30} ${by - 36} L 710 215 M ${bx + 30} ${by + 36} L 710 685" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" fill="none"/><circle cx="${bx}" cy="${by}" r="46" fill="none" stroke="#fff" stroke-width="8"/>`, { o: zk });
      out += g(cellK(600, 470, { glow: 0.6 + 0.4 * Math.sin(t * 4) }) + cellDots(600, 470, t, { n: 10, r: 18, bounce: 1, seed: 2 }), { x: 1010, y: 450, s: Math.max(back(zk), 0.001), o: zk });
      out += lab(1060, 160, 'こんぶを けんきゅうする だいがくの せんせいの せつめい', prog(t, cue(1) + 0.4, 0.4), { size: 34, col: C.blueUi });
      out += tag(1288, 300, 1570, 250, 'まく（とじこめやく）', prog(t, cue(1) + 3.0, 0.3), { col: KD.memD, size: 38 });
    }
    // おとうと（まるい まどから のぞく）
    const pS = cue(2) - 1.1, px = 1690, py = 650, pr = 150, pk = prog(t, pS, 0.4);
    if (pk > 0) {
      let p = `<clipPath id="alp"><circle cx="${px}" cy="${py}" r="${pr}"/></clipPath><circle cx="${px}" cy="${py}" r="${pr}" fill="${C.paper}"/>`;
      p += `<g clip-path="url(#alp)">${kidShow('B', t, px, py + 165, { s: 0.5, start: cue(2) - 0.8, n: 0, bubble: false, enter: 'rise', look: [-8, -4] })}</g>`;
      p += `<circle cx="${px}" cy="${py}" r="${pr}" fill="none" stroke="#f2c94c" stroke-width="18"/><circle cx="${px}" cy="${py}" r="${pr + 9}" fill="none" stroke="#b8902a" stroke-width="4"/>`;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39; p += `<circle cx="${(px + Math.cos(a) * pr).toFixed(1)}" cy="${(py + Math.sin(a) * pr).toFixed(1)}" r="5" fill="#b8902a"/>`; }
      out += g(p, { o: pk });
      out += talkBubble('B', 1600, 400, px - 6, py + 165 - 370 * 0.5 - 4, 46);
    }
    out += pop(badge('うまみは そとへ でない', { fill: C.accent, size: 46, pad: 40 }), t, cue(3) + 1.6, 1010, 772);
    return out;
  },
});

// 7. とった ひの うちに ほす。ほした こんぶは もう いきて いない
const STONES = Array.from({ length: 150 }, (_, i) => [(i % 25) * 80 + 20 + rnd(i, 41) * 40, 452 + Math.floor(i / 25) * 78 + rnd(i, 42) * 40, 26 + rnd(i, 43) * 16]);
SCENES.push({
  id: 'dry',
  draw(t) {
    const d0 = cueE(0) - cue(0);
    let out = `<rect width="1920" height="1080" fill="#cfeaf8"/><rect y="330" width="1920" height="110" fill="${KD.sea1}"/><rect y="330" width="1920" height="12" fill="${KD.sea0}"/><rect y="430" width="1920" height="650" fill="${KD.sand}"/>`;
    STONES.forEach(([x, y, r]) => { out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="${KD.stone}" stroke="${KD.stoneD}" stroke-width="3"/>`; });
    // おひさま
    let sun = `<circle r="70" fill="${KD.sun}"/>`;
    for (let i = 0; i < 12; i++) sun += `<line x1="0" y1="-92" x2="0" y2="-124" stroke="${KD.sun}" stroke-width="12" stroke-linecap="round" transform="rotate(${i * 30 + t * 8})"/>`;
    out += g(sun, { x: 1640, y: 190 }) + topBadge();
    // こんぶ（とった ときの いろ → かわいた いろ）
    const dk = eo(prog(t, cue(0) + d0 * 0.5, d0 * 0.5 + 1.0));
    const col = mix(KD.kelp, KD.dry, dk), ln = mix(KD.kelpD, KD.dryD, dk), hi = mix(KD.kelpL, KD.dryL, dk);
    [[900, 520, -1.5], [1040, 610, 1.2], [880, 700, -0.8], [1020, 790, 1.5]].forEach(([x, y, r], i) => {
      const k = eo(prog(t, cue(0) + 0.2 + i * 0.35, 0.8));
      out += g(driedK(1280, 66, col, ln, hi), { x: lerp(-800, x, k), y, r });
      for (let j = 0; j < 4; j++) out += wavy(x - 480 + j * 320 + i * 40, y - 40, 60, t + j + i, '#fff', 6, dk < 1 ? prog(t, cue(0) + d0 * 0.5, 0.5) * (1 - dk) * (0.5 + 0.3 * Math.sin(t * 3 + j)) : 0);
    });
    out += lab(360, 180, '7〜9がつに とる', prog(t, cue(0) + d0 * 0.14, 0.3), { size: 44, col: KD.sea2 });
    out += lab(430, 262, 'その ひの うちに ほす', prog(t, cue(0) + d0 * 0.42, 0.3), { size: 44, col: C.ochre });
    out += lab(470, 344, 'いしを しきつめた ほしば', prog(t, cue(0) + d0 * 0.7, 0.3), { size: 44, col: KD.stoneD });
    out += pop(g(`<rect x="-330" y="-56" width="660" height="112" rx="56" fill="#fff" stroke="${KD.gray}" stroke-width="6"/>` + ctext(0, 3, 'もう いきて いない', { size: 56, w: 900, fill: KD.gray })), t, cue(1) + 0.9, 1180, 250);
    return out;
  },
});

// 8. いきて いないと まくが こわれる → みずに いれると うまみが とけだす
SCENES.push({
  id: 'dead',
  draw(t) {
    let out = paperBg() + topBadge();
    const dash = eo(prog(t, cue(3) + 1.0, 4.5));
    out += `<rect x="60" y="130" width="1800" height="690" rx="40" fill="${mix(KD.water, KD.dashi, dash)}" stroke="${KD.glass}" stroke-width="8"/>`;
    out += lab(210, 182, 'みずの なか', prog(t, 0.4, 0.3), { size: 34, col: C.blueUi });
    // ほした こんぶ と 大きく した さいぼう
    out += pop(driedK(400, 120), t, 0.2, 330, 350);
    out += lab(330, 250, 'ほした こんぶ', prog(t, 0.6, 0.3), { size: 36, col: KD.dry });
    out += g(`<path d="M 438 318 L 880 230 M 438 382 L 880 690" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 12" fill="none"/><circle cx="400" cy="350" r="44" fill="none" stroke="${C.ink}" stroke-width="7"/>`, { o: prog(t, 0.5, 0.4) });
    const brk = eio(prog(t, cue(0) + 1.0, 1.8));
    const lk = 0.3 * eo(prog(t, cue(1) + 0.6, 3.0)) + 0.62 * eo(prog(t, cue(3) + 0.3, 4.6));
    out += pop(cellK(600, 460, { brk }), t, 0.5, 1180, 460);
    if (t > 0.9) out += g(cellDots(600, 460, t, { n: 12, r: 18, leak: lk, seed: 1, reach: 230 }), { x: 1180, y: 460, o: prog(t, 0.9, 0.3) });
    // こわれる ところの きらっ
    const ck = prog(t, cue(0) + 1.2, 1.2);
    if (ck > 0 && ck < 1) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 250 + 60 * ck; out += `<path d="M 0 -14 L 5 0 L 0 14 L -5 0 Z" fill="${KD.mem}" opacity="${1 - ck}" transform="translate(${(1180 + Math.cos(a) * r * 1.15).toFixed(1)} ${(460 + Math.sin(a) * r * 0.85).toFixed(1)}) rotate(${i * 45})"/>`; }
    out += pop(badge('まくが こわれる', { fill: C.redUi, size: 46, pad: 38 }), t, cue(0) + 2.2, 1180, 180);
    out += tag(1458, 330, 1660, 250, 'とぎれた まく', prog(t, cue(1) + 0.8, 0.3), { col: KD.memD, size: 36 });
    // カメレオン（ルーペで のぞく）
    // kidShow は 画面の左がわの カメレオンを 左むきに する（helpers.js）。ここでは さいぼう（右）を のぞかせたいので、左右を うらがえして 置き、吹き出しは べつに 出す
    out += `<g transform="translate(600 0) scale(-1 1)">${kidShow('K', t, 300, 800, { s: 0.8, start: cue(2) - 0.9, n: 0, enter: 'pop', bubble: false })}</g>`;
    out += talkBubble('K', 640, 556, 386, 678, 46);
    out += pop(badge('うまみが みずへ とけだす', { fill: KD.umD, size: 46, pad: 38 }), t, cue(3) + 2.6, 1180, 776);
    return out;
  },
});

// 9. みずに つけて おくと、うまみが どんどん とけだす（30ぷんで 4ばい いじょう）
SCENES.push({
  id: 'soak',
  draw(t) {
    let out = paperBg() + topBadge();
    const d0 = cueE(0) - cue(0), k = prog(t, cue(0) + 0.5, d0 + 1.0), ke = eo(k);
    // コップ
    const [cb, cf] = cupK(440, 500, mix(KD.water, KD.dashi, ke), 0.82);
    let cup = cb + `<ellipse cx="0" cy="-170" rx="${130 + 60 * ke}" ry="${70 + 60 * ke}" fill="${KD.dashiD}" opacity="${0.5 * ke}" filter="url(#soft)"/>`;
    for (let i = 0; i < 26; i++) {
      const f = i / 26 * 0.85, a = clamp((k - f) / 0.3);
      if (a <= 0) continue;
      const ang = rnd(i, 51) * Math.PI * 2, r = eo(a) * (60 + rnd(i, 52) * 90);
      const x = (rnd(i, 53) - 0.5) * 180 + Math.cos(ang) * r, y = -170 + Math.sin(ang) * r * 1.2 + Math.sin(t * 1.2 + i) * 5;
      cup += udot(clamp(x, -165, 165), clamp(y, -385, -26), 10, Math.min(1, a * 3));
    }
    cup += g(driedK(230, 70), { y: -170, r: -6 }) + cf;
    out += pop(cup, t, 0.2, 470, 800);
    out += lab(470, 210, 'みずに つけて おく', prog(t, 0.5, 0.3), { size: 42, col: C.blueUi });
    out += pop(clockK(100, k * 0.5), t, cue(0) + 0.2, 850, 330);
    out += g(ctext(0, 0, Math.round(30 * k) + 'ぷん', { size: 64, w: 900, fill: C.redUi }), { x: 850, y: 490, o: prog(t, cue(0) + 0.3, 0.3) });
    // じっけんの けっか
    const cS = cue(1) - 0.2, W = 600;
    let c = card(840, 600);
    c += ctext(0, -236, 'だしの なかの グルタミンさん', { size: 46, w: 900 }) + ctext(0, -178, '（ある じっけんの けっか）', { size: 30, w: 700, fill: C.muted });
    c += text(-360, -104, 'つけずに とった だし', { size: 38, w: 900, anchor: 'start' });
    c += `<rect x="-360" y="-74" width="${W * 646 / 2898 * eo(prog(t, cue(1) + 0.8, 0.8))}" height="56" rx="12" fill="${KD.um}"/>`;
    c += text(-360, 36, '30ぷん つけてから とった だし', { size: 38, w: 900, anchor: 'start' });
    c += `<rect x="-360" y="66" width="${W * eo(prog(t, cue(1) + 2.2, 1.6))}" height="56" rx="12" fill="${KD.umD}"/>`;
    out += pop(c, t, cS, 1400, 480);
    out += burst(1400, 700, '4ばい いじょう！', t, cue(1) + 4.2, { col: C.redUi, size: 56 });
    return out;
  },
});

// 10. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 300);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -112, 'せいかい！', { size: 54, w: 900, fill: C.red }), { x: 430, y: 300, o: ring, s: Math.max(back(ring), 0.001) });
      // くらべ：いきて いる さいぼう と ほした こんぶの さいぼう
      const c1 = 'いきて いる：まくが とじこめる', c2 = 'ほした こんぶ：うまみが とけだす';
      let L = `<rect x="-310" y="-185" width="620" height="370" rx="30" fill="${KD.sea0}"/>` + g(cellK(290, 220) + cellDots(290, 220, t, { n: 6, r: 13, bounce: 0.6, seed: 5 }), { y: -40 }) + lab(0, 130, c1, 1, { size: fit(c1, 540, 36, 900), col: C.accent });
      const lk2 = eo(prog(t, 3.9, 2.2));
      let R = `<rect x="-310" y="-185" width="620" height="370" rx="30" fill="${KD.dashi}"/>` + g(cellK(290, 220, { brk: 1 }) + cellDots(290, 220, t, { n: 6, r: 13, leak: lk2 * 0.9, seed: 3, reach: 70 }), { y: -40 }) + lab(0, 130, c2, 1, { size: fit(c2, 540, 36, 900), col: KD.umD });
      a += pop(L, t, 2.4, 620, 630) + pop(R, t, 3.4, 1300, 630);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const d1 = cueE(1) - cue(1);
      const items = [
        [okIcon(), 'コップを 2つ。こんぶ＋みず と、みずだけ', '（こんぶは おとなが ちいさく きる）', C.ink, cue(1)],
        [okIcon(), '20ぷん おいて、みずの いろを くらべる', '（こんぶの まわりの みずを よく みる）', C.ink, cue(2)],
        [warnIcon(1), 'はさみは おとなが つかう', 'ちいさい こは、かわいた こんぶを くちに いれない', C.red, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 46, 900)));
      items.forEach(([icn, s, s2, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }) + (s2 ? text(64, 62, s2, { size: 36, w: 700, anchor: 'start', fill: i === 2 ? C.red : C.muted }) : ''), t, st, 124, 350 + i * 150); });
      // 絵
      let p = card(540, 560, { fill: '#fff' });
      const cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      const cupsO = win(t, cue(1) - 0.2, cue(3) - 0.1, 0.3);
      if (cupsO > 0) {
        const yl = eo(prog(t, cue(2) + 0.6, 4.0));
        const [b1, f1] = cupK(170, 220, KD.water, 0.8), [b2, f2] = cupK(170, 220, mix(KD.water, KD.dashi, yl), 0.8);
        let q = `<line x1="-240" y1="150" x2="240" y2="150" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
        q += g(b1 + f1, { x: -125, y: 148 });
        let rc = b2 + `<ellipse cx="0" cy="-60" rx="62" ry="46" fill="${KD.dashiD}" opacity="${0.5 * yl}" filter="url(#soft)"/>`;
        [[-26, -44, -12], [22, -70, 14], [8, -30, 4]].forEach(([x, y, r], i) => { const kk = eo(prog(t, cue(1) + d1 * 0.42 + i * 0.25, 0.6)); rc += g(driedK(56, 22), { x, y: lerp(-330, y, kk), r, o: prog(t, cue(1) + d1 * 0.42 + i * 0.25, 0.15) }); });
        q += g(rc + f2, { x: 125, y: 148 });
        q += ctext(-125, -112, 'みずだけ', { size: 34, w: 900, fill: C.blueUi }) + ctext(125, -112, 'こんぶ＋みず', { size: 34, w: 900, fill: KD.umD });
        const clO = prog(t, cue(2) - 0.1, 0.3);
        if (clO > 0) q += g(clockK(46, prog(t, cue(2) + 0.6, 4.0) / 3), { x: -60, y: -205, o: clO }) + g(text(0, -203, '20ぷん', { size: 42, w: 900, anchor: 'start', fill: C.redUi }), { o: clO });
        q += t < cue(2) - 0.1 ? cap('コップを 2つ ならべる') : cap('みずの いろを くらべる');
        p += g(q, { o: cupsO });
      }
      const p3 = prog(t, cue(3) - 0.1, 0.3);
      if (p3 > 0) {
        let q = g(scissorsK(1.0), { x: -128, y: -50 }) + ctext(-128, 100, 'おとなが つかう', { size: 28, w: 900, fill: C.red });
        q += g(driedK(150, 50), { x: 130, y: -70, r: -8 }) + cross(130, -70, 0.9, C.red) + ctext(130, 100, 'くちに いれない', { size: 28, w: 900, fill: C.red });
        q += cap('おとなと いっしょに', C.red);
        p += g(q, { o: p3 });
      }
      b += pop(p, t, cue(1) + 0.3, 1590, 500);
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
    const es = 'くわしくは サイトの「こんぶは、どうして うみの なかで だしを ださないの？」へ';
    out += g(text(0, 0, es, { size: fit(es, 1180, 34), w: 700, fill: '#d9e6dc' }), { x: 1020, y: 772, o: prog(t, 2.0, 0.5) });
    out += g(text(0, 0, '出典は 概要欄に', { size: 28, w: 700, fill: '#d9e6dc' }), { x: 1020, y: 820, o: prog(t, 2.0, 0.5) });
    const es2 = 'はさみは おとなが つかう ／ ちいさい こは、かわいた こんぶを くちに いれない';
    out += g(text(0, 0, es2, { size: fit(es2, 1000, 28), w: 700, fill: '#fff3c4' }), { x: 1040, y: 868, o: prog(t, 2.4, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
