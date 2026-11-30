
// ---------- この動画の道具（でんきを けすと、どうして くらく なるの？） ----------
// 色の約束：ひかり＝オレンジの せん（なかは きいろ）、すいこまれる＝せんが ほそく うすく なる、ねつ＝あかい なみせん、くらい へや＝こんいろ
const LO = {
  ray: '#f59a2e', rayIn: '#ffe68a', glow: '#fff0a8', dark: '#0b1124', wall: '#f6ead0', floor: '#cfa878', floorD: '#b98f60',
  wood: '#b98a5a', woodD: '#8f6740', heat: '#e2533a', mirror: '#a9d3ea', mirrorD: '#6fa9cc', skinA: '#f1cdb0', sky: '#1e2b4d',
};
// 行の中の わりあい（0〜1）の時刻。ナレーションの長さが変わっても、ことばに合う
const cueF = (k, f) => lerp(cue(k), cueE(k), f);

// ひかりの せん：(x1,y1) から (x2,y2) へ、k（0〜1）だけ のびる。w=ふとさ、o=こさ、head=やじるし
function ray(x1, y1, x2, y2, { k = 1, w = 12, o = 1, head = true, col = LO.ray, inner = LO.rayIn } = {}) {
  if (k <= 0.001 || o <= 0.001) return '';
  const xe = lerp(x1, x2, k), ye = lerp(y1, y2, k), a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(xe - x1, ye - y1);
  const h = head ? 14 + w * 1.5 : 0, cut = Math.min(h * 0.8, len);
  const bx = xe - Math.cos(a) * cut, by = ye - Math.sin(a) * cut;
  let s = `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  s += `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${inner}" stroke-width="${w * 0.36}" stroke-linecap="round"/>`;
  if (head && len > 6) {
    const p = da => `${xe - h * Math.cos(a + da)} ${ye - h * Math.sin(a + da)}`;
    s += `<path d="M ${xe} ${ye} L ${p(0.5)} L ${p(-0.5)} Z" fill="${col}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  return `<g opacity="${clamp(o)}">${s}</g>`;
}
// おれせんの 道具
const segLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const polyCum = P => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + segLen(P[i - 1], P[i])); return c; };
function polySlice(P, d0, d1) {
  const out = []; let acc = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const L = segLen(P[i], P[i + 1]), a = acc, b = acc + L; acc = b;
    if (b <= d0 || a >= d1 || L === 0) continue;
    const k0 = clamp((d0 - a) / L), k1 = clamp((d1 - a) / L);
    if (!out.length) out.push([lerp(P[i][0], P[i + 1][0], k0), lerp(P[i][1], P[i + 1][1], k0)]);
    out.push([lerp(P[i][0], P[i + 1][0], k1), lerp(P[i][1], P[i + 1][1], k1)]);
  }
  return out;
}
const polyD = pts => 'M ' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');

// つりさげの あかり。(x, y0) から len だけ さがる。on: 0〜1。でんきゅうは (x, y0 + len + 62 * s)
function ceilLamp(x, y0, len, on = 1, s = 1) {
  const y = y0 + len;
  let o = on > 0 ? `<circle cx="${x}" cy="${y + 50 * s}" r="${230 * s}" fill="${LO.glow}" opacity="${0.5 * on}" filter="url(#glow)"/>` : '';
  o += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y}" stroke="#5b5a52" stroke-width="${7 * s}"/>`;
  o += `<circle cx="${x}" cy="${y + 62 * s}" r="${34 * s}" fill="${mix('#9aa0ac', '#fff8cc', on)}"/>`;
  o += `<path d="M ${x - 96 * s} ${y + 62 * s} Q ${x - 84 * s} ${y - 6 * s} ${x} ${y - 6 * s} Q ${x + 84 * s} ${y - 6 * s} ${x + 96 * s} ${y + 62 * s} Z" fill="${mix('#7f8796', '#f2c95a', on)}"/>`;
  o += `<rect x="${x - 16 * s}" y="${y - 16 * s}" width="${32 * s}" height="${16 * s}" rx="${5 * s}" fill="#5b5a52"/>`;
  return o;
}
// でんきゅう（くちがねが した）
function bulbIcon(x, y, s = 1, on = 1) {
  let o = on > 0 ? `<circle cx="0" cy="-30" r="150" fill="${LO.glow}" opacity="${0.7 * on}" filter="url(#glow)"/>` : '';
  o += `<rect x="-30" y="62" width="60" height="50" rx="10" fill="#8d9199"/><path d="M -30 78 L 30 78 M -30 94 L 30 94" stroke="#6d7179" stroke-width="5"/>`;
  o += `<path d="M -34 70 Q -36 46 -62 16 A 80 80 0 1 1 62 16 Q 36 46 34 70 Z" fill="${mix('#d5d8de', '#ffe98a', on)}" stroke="${mix('#aeb3bd', '#f0b93a', on)}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="M -18 62 L -10 4 L 0 26 L 10 4 L 18 62" fill="none" stroke="${mix('#8d9199', '#f59a2e', on)}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
  o += `<path d="M -48 -62 A 62 62 0 0 1 -14 -90" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.85"/>`;
  return g(o, { x, y, s });
}
// かべの スイッチ。on で うえが きいろ
function wallSwitch(x, y, on = true, s = 1) {
  return g(`<rect x="-44" y="-62" width="88" height="124" rx="12" fill="#fffdf6" stroke="#cfc4ab" stroke-width="4"/>
    <rect x="-24" y="-40" width="48" height="80" rx="8" fill="#efe8d6" stroke="#cfc4ab" stroke-width="3"/>
    <rect x="-24" y="${on ? -40 : 0}" width="48" height="40" rx="8" fill="${on ? '#f3c64a' : '#9aa3b2'}"/>
    <circle cx="0" cy="${on ? -20 : 20}" r="6" fill="${on ? '#fff7d0' : '#6f7786'}"/>`, { x, y, s });
}
// おとなの て（みぎから のびる。ゆびさきが (x, y)）
function adultHand(x, y, s = 1) {
  return g(`<rect x="214" y="-52" width="900" height="112" rx="40" fill="#5f7fa6"/>
    <rect x="198" y="-58" width="50" height="124" rx="18" fill="#4f6d92"/>
    <path d="M 74 -46 Q 40 -50 34 -18 L 34 30 Q 40 62 82 62 L 214 58 L 214 -48 Z" fill="${LO.skinA}"/>
    <rect x="0" y="-16" width="120" height="32" rx="16" fill="${LO.skinA}"/>
    <path d="M 62 22 Q 92 26 98 42 M 66 38 Q 90 44 94 58" fill="none" stroke="#dcb596" stroke-width="5" stroke-linecap="round"/>`, { x, y, s });
}
// りんご。k: 0 ひかりが あたって いない（はいいろ）〜 1 あかい
function appleIcon(x, y, s = 1, k = 1) {
  const c = mix('#9a9da4', '#e3423a', k), c2 = mix('#7f8289', '#b92b28', k);
  return g(`<path d="M 0 -62 C -30 -86 -96 -70 -96 -6 C -96 56 -52 92 -24 92 C -10 92 -6 86 0 86 C 6 86 10 92 24 92 C 52 92 96 56 96 -6 C 96 -70 30 -86 0 -62 Z" fill="${c}"/>
   <path d="M 44 -40 C 72 -28 80 4 70 36" fill="none" stroke="${c2}" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
   <path d="M -58 -32 C -68 -10 -66 14 -56 30" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity="${0.2 + 0.55 * k}"/>
   <path d="M 0 -60 Q 2 -92 14 -104" fill="none" stroke="#6b4a2f" stroke-width="9" stroke-linecap="round"/>
   <path d="M 12 -92 Q 44 -120 70 -98 Q 44 -78 12 -92 Z" fill="${mix('#9a9da4', '#58b04c', k)}"/>`, { x, y, s });
}
// おおきな はっぱ
function leafIcon(x, y, s = 1, r = 0) {
  return g(`<path d="M -210 40 C -150 -110 60 -150 220 -70 C 190 70 30 140 -110 110 C -150 100 -190 80 -210 40 Z" fill="#4fae52"/>
   <path d="M -244 70 L -200 38 C -80 10 80 -40 204 -66" fill="none" stroke="#2f7a36" stroke-width="10" stroke-linecap="round"/>
   <path d="M -100 6 L -70 -72 M -10 -18 L 30 -102 M 80 -42 L 130 -104 M -80 2 L -34 84 M 10 -24 L 66 66 M 100 -46 L 146 22" fill="none" stroke="#2f7a36" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`, { x, y, s, r });
}
// ねつの ゆらゆら（あかい なみせん）。dir -1 で うえむき
function heatW(x, y, { h = 70, n = 3, t = 0, o = 1, s = 1, col = LO.heat, dir = -1 } = {}) {
  if (o <= 0.001) return '';
  let out = '';
  for (let i = 0; i < n; i++) {
    const px = x + (i - (n - 1) / 2) * 26 * s, ph = t * 4 + i * 1.3;
    let d = `M ${px} ${y}`;
    for (let j = 1; j <= 8; j++) d += ` L ${(px + Math.sin(ph + j * 0.95) * 8 * s).toFixed(1)} ${(y + dir * h * s * j / 8).toFixed(1)}`;
    out += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${6 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<g opacity="${clamp(o)}">${out}</g>`;
}
// ちきゅう
function earthIcon(x, y, r) {
  return `<g transform="translate(${x} ${y})"><circle r="${r * 1.14}" fill="#7fc4ff" opacity="0.3" filter="url(#soft)"/><circle r="${r}" fill="#2f7fd0"/>
   <clipPath id="ecl"><circle r="${r}"/></clipPath><g clip-path="url(#ecl)">
   <path d="M ${-r * 0.75} ${-r * 0.5} q ${r * 0.35} ${-r * 0.3} ${r * 0.6} ${-r * 0.05} q ${r * 0.1} ${r * 0.3} ${-r * 0.05} ${r * 0.5} q ${-r * 0.05} ${r * 0.35} ${-r * 0.3} ${r * 0.55} q ${-r * 0.3} ${-r * 0.2} ${-r * 0.25} ${-r * 0.55} Z" fill="#4fb35a"/>
   <path d="M ${r * 0.2} ${-r * 0.75} q ${r * 0.5} 0 ${r * 0.7} ${r * 0.45} q ${-r * 0.2} ${r * 0.35} ${-r * 0.5} ${r * 0.15} q ${-r * 0.3} ${-r * 0.2} ${-r * 0.2} ${-r * 0.6} Z" fill="#4fb35a"/>
   <path d="M ${r * 0.25} ${r * 0.25} q ${r * 0.35} ${-r * 0.1} ${r * 0.5} ${r * 0.2} q ${-r * 0.1} ${r * 0.4} ${-r * 0.45} ${r * 0.45} Z" fill="#4fb35a"/>
   <ellipse cx="${-r * 0.2}" cy="${-r * 0.84}" rx="${r * 0.5}" ry="${r * 0.12}" fill="#fff" opacity="0.85"/></g>
   <circle r="${r}" fill="url(#lampshine)" opacity="0.5"/></g>`;
}

// ---- まえから みた へや（つかみ・まどの 場面）。lit: 1 あかるい 〜 0 まっくら。shut: まど（1 しまっている 〜 0 あいている） ----
const WIN = { x: 170, y: 170, w: 460, h: 370 };
const SWITCH_AT = [1770, 440];
function nightGlass(o = 1) {
  const { x, y, w, h } = WIN;
  let s = `<rect x="${x + 20}" y="${y + 20}" width="${w - 40}" height="${h - 40}" fill="${LO.sky}"/>`;
  s += `<path d="M ${x + 330} ${y + 70} a 46 46 0 1 0 40 70 a 36 36 0 1 1 -40 -70 Z" fill="#ffe9a8"/>`;
  [[80, 80], [150, 150], [240, 70], [110, 250], [300, 230], [200, 290], [380, 290]].forEach(([dx, dy], i) => { s += `<circle cx="${x + dx}" cy="${y + dy}" r="${3 + (i % 3)}" fill="#fff" opacity="0.8"/>`; });
  return `<g opacity="${clamp(o)}">${s}</g>`;
}
function windowPanes(shut) {
  const { x, y, w, h } = WIN, pw = (w - 40) / 2, py = y + 20, ph = h - 40;
  const pane = px => `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#cfe8ff" fill-opacity="0.16" stroke="#fffdf6" stroke-width="12"/>
    <path d="M ${px + 30} ${py + 110} L ${px + 90} ${py + 40} M ${px + 50} ${py + 150} L ${px + 130} ${py + 56}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.35"/>`;
  const rx = x + 20 + pw - (1 - shut) * pw * 0.8;
  let s = pane(x + 20) + pane(rx);
  // かぎ（しまると まわる）
  s += `<g transform="translate(${x + w / 2} ${py + ph / 2}) rotate(${lerp(-80, 0, prog(shut, 0.9, 0.1))})" opacity="${prog(shut, 0.85, 0.1)}"><rect x="-22" y="-8" width="44" height="16" rx="8" fill="#b9b4a6"/><circle r="9" fill="#8f8a7c"/></g>`;
  return s;
}
function roomFront(lit, { shut = 1 } = {}) {
  const d = 1 - lit, { x, y, w, h } = WIN;
  let o = `<rect width="1920" height="760" fill="${LO.wall}"/><rect y="760" width="1920" height="320" fill="${LO.floor}"/><rect y="742" width="1920" height="20" fill="#e6d3aa"/>`;
  o += [860, 950, 1040].map(yy => `<line x1="0" y1="${yy}" x2="1920" y2="${yy}" stroke="${LO.floorD}" stroke-width="3" opacity="0.5"/>`).join('');
  o += `<ellipse cx="620" cy="905" rx="430" ry="62" fill="#d98b6a" opacity="0.9"/><ellipse cx="620" cy="905" rx="352" ry="44" fill="none" stroke="#f3d7b8" stroke-width="6" opacity="0.8"/>`;
  // とけい
  o += `<g transform="translate(780 320)"><circle r="60" fill="#fffdf6" stroke="${LO.woodD}" stroke-width="10"/><path d="M 0 0 L 0 -36 M 0 0 L 24 14" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><circle r="6" fill="${C.ink}"/></g>`;
  // たな と うえきばち
  const bk = ['#e0715f', '#5f9e86', '#35657f', '#f6b500', '#a85a4d', '#7fa8d6', '#c98bb0'];
  o += `<rect x="1240" y="360" width="330" height="384" rx="10" fill="${LO.wood}"/><rect x="1258" y="378" width="294" height="348" fill="#7a5534"/>`;
  [0, 1, 2].forEach(r => {
    const sy = 378 + r * 116;
    for (let i = 0; i < 8; i++) { const bh = 66 + rnd(i + r * 9, 21) * 26, bw = 25 + rnd(i + r * 9, 22) * 8; o += `<rect x="${1266 + i * 35}" y="${sy + 100 - bh}" width="${bw}" height="${bh}" rx="3" fill="${bk[(i * 3 + r * 2) % 7]}"/>`; }
    o += `<rect x="1258" y="${sy + 100}" width="294" height="16" fill="${LO.wood}"/>`;
  });
  o += `<path d="M 1372 360 L 1382 296 L 1442 296 L 1452 360 Z" fill="#c8704f"/><path d="M 1412 298 C 1380 250 1350 240 1340 200 C 1382 210 1402 240 1412 280 C 1410 230 1420 190 1452 170 C 1462 220 1442 260 1416 290 C 1442 250 1472 240 1492 250 C 1472 282 1442 292 1412 298 Z" fill="#4fae52"/>`;
  // つみき
  o += `<rect x="1010" y="830" width="64" height="64" rx="8" fill="#e0715f"/><rect x="1084" y="842" width="52" height="52" rx="8" fill="#5f9e86"/><circle cx="1180" cy="866" r="30" fill="#f6b500"/>`;
  // まど（そとは よる）
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fffdf6" stroke="#d5c8ad" stroke-width="6"/>` + nightGlass(1) + windowPanes(shut);
  o += `<rect x="${x - 16}" y="${y + h - 4}" width="${w + 32}" height="22" rx="8" fill="#fffdf6" stroke="#d5c8ad" stroke-width="4"/>`;
  // スイッチ と あかり
  o += wallSwitch(SWITCH_AT[0], SWITCH_AT[1], lit > 0.5, 0.9);
  o += ceilLamp(960, 0, 150, lit);
  // くらさ（まどの そとだけ、ほんの すこし あかるく のこる）
  if (d > 0) o += `<rect width="1920" height="1080" fill="${LO.dark}" opacity="${0.91 * d}"/>` + nightGlass(0.7 * d) + g(windowPanes(shut), { o: 0.25 * d });
  return o;
}
// くらい へやの なかでは、からだを くらく する（ふきだしは あかるいまま）
const dimDef = d => `<filter id="dimf" color-interpolation-filters="sRGB" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="${lerp(1, 0.2, d)} 0 0 0 0  0 ${lerp(1, 0.23, d)} 0 0 0  0 0 ${lerp(1, 0.38, d)} 0 0  0 0 0 1 0"/></filter>`;
function kidDim(who, t, x, y, opt) {
  const full = kidShow(who, t, x, y, opt), body = kidShow(who, t, x, y, { ...opt, bubble: false });
  return `<g filter="url(#dimf)">${body}</g>` + (full.startsWith(body) ? full.slice(body.length) : '');
}
// おとなの てが スイッチを おす（tOff の しゅんかんに おす）
function pressHand(t, tOff, x, y, s = 1) {
  const hk = Math.min(eo(prog(t, tOff - 0.9, 0.75)), 1 - eio(prog(t, tOff + 0.45, 0.8)));
  const push = Math.sin(prog(t, tOff - 0.12, 0.3) * Math.PI) * 8;
  return adultHand(x + 26 * s - push + (1 - hk) * 460, y, s);
}

// ---- よこから みた へや（スイッチ・はねかえる 場面） ----
const RB = { x0: 100, x1: 1260, y0: 150, y1: 810, lx: 680 };
const RB_L = [RB.lx, RB.y0 + 70 + 62 * 0.8];   // でんきゅうの いち
const CHEST = { x: 790, y: 700, w: 190 };
function roomBox(k) {
  const dk = c => mix(c, '#18213f', (1 - k) * 0.86);
  return `<rect x="${RB.x0 - 28}" y="${RB.y0 - 28}" width="${RB.x1 - RB.x0 + 56}" height="${RB.y1 - RB.y0 + 56}" rx="20" fill="#8a6f55"/>` +
    `<rect x="${RB.x0}" y="${RB.y0}" width="${RB.x1 - RB.x0}" height="${RB.y1 - RB.y0}" fill="${dk(LO.wall)}"/>`;
}
function roomBoxThings(k, on) {
  const dk = c => mix(c, '#18213f', (1 - k) * 0.86);
  // ソファ
  let o = `<rect x="176" y="786" width="26" height="24" fill="${dk(LO.woodD)}"/><rect x="478" y="786" width="26" height="24" fill="${dk(LO.woodD)}"/>`;
  o += `<rect x="170" y="620" width="340" height="140" rx="36" fill="${dk('#7fa9cc')}"/><rect x="150" y="694" width="380" height="96" rx="30" fill="${dk('#5c8cb2')}"/>`;
  o += `<rect x="216" y="664" width="110" height="60" rx="18" fill="${dk('#f3c64a')}"/>`;
  // たんす
  o += `<rect x="${CHEST.x}" y="${CHEST.y}" width="${CHEST.w}" height="${RB.y1 - CHEST.y}" rx="10" fill="${dk(LO.wood)}"/>`;
  [716, 762].forEach(yy => { o += `<rect x="${CHEST.x + 16}" y="${yy}" width="${CHEST.w - 32}" height="36" rx="6" fill="${dk('#d3a877')}"/><circle cx="${CHEST.x + CHEST.w / 2}" cy="${yy + 18}" r="6" fill="${dk(LO.woodD)}"/>`; });
  return o + ceilLamp(RB.lx, RB.y0, 70, on, 0.8);
}
// かべ・ゆか・てんじょうで はねかえる みち
function traceBox(x, y, ang, n) {
  const P = [[x, y]]; let dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const tx = dx > 0 ? (RB.x1 - x) / dx : dx < 0 ? (RB.x0 - x) / dx : 1e9;
    const ty = dy > 0 ? (RB.y1 - y) / dy : dy < 0 ? (RB.y0 - y) / dy : 1e9;
    const tt = Math.min(tx, ty); x += dx * tt; y += dy * tt; P.push([x, y]);
    if (tx < ty) dx = -dx; else dy = -dy;
  }
  return P;
}
const PULSE_P = [0.2, 0.62, 1.12, 1.62, 2.1, 2.55, 2.96].map(a => traceBox(RB_L[0], RB_L[1], a, 3));
const PULSE_C = PULSE_P.map(polyCum);
// あかりから つぎつぎ でる ひかり。tau: いまの じかん、tEnd: あたらしい ひかりが でなく なった じかん
function pulses(tau, tEnd) {
  let o = ''; const V = 1000, GAP = 0.55, LEN = 170;
  PULSE_P.forEach((P, j) => {
    const cum = PULSE_C[j], total = cum[cum.length - 1], off = j * 0.21;
    const base = Math.floor((tau - off) / GAP) * GAP + off;
    for (let n = 0; n < 14; n++) {
      const e = base - n * GAP;
      if (e > tEnd) continue;
      const d = (tau - e) * V; if (d < 0 || d - LEN > total) continue;
      let seg = cum.findIndex((c, i) => i > 0 && d <= c); seg = seg < 0 ? cum.length - 2 : seg - 1;
      const it = Math.pow(0.5, seg), pts = polySlice(P, Math.max(0, d - LEN), Math.min(d, total));
      if (pts.length < 2) continue;
      o += `<path d="${polyD(pts)}" fill="none" stroke="${LO.ray}" stroke-width="${(3 + 9 * it).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.25 + 0.75 * it).toFixed(2)}"/>`;
    }
  });
  return o;
}
// はねかえる たびに ほそく なる 1ぽんの ひかり：みぎの かべ → たんすの うえ → ひだりの かべ → てんじょう
const FEAT = (() => {
  const c = Math.cos(0.42), s = Math.sin(0.42);
  let x = RB_L[0], y = RB_L[1], tt = (RB.x1 - x) / c;
  const P = [[lerp(x, RB.x1, 0.3), y + s * tt * 0.3]];
  x = RB.x1; y += s * tt; P.push([x, y]);
  tt = (CHEST.y - y) / s; x -= c * tt; y = CHEST.y; P.push([x, y]);
  tt = (x - RB.x0) / c; x = RB.x0; y -= s * tt; P.push([x, y]);
  tt = (y - RB.y0) / s; x += c * tt; y = RB.y0; P.push([x, y]);
  return P;
})();
const FEAT_C = polyCum(FEAT), FEAT_W = [22, 15, 9, 5], FEAT_N = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// 1. つかみ：パチッ → まっくら。ひかりは どこへ？
SCENES.push({
  id: 'hook',
  get night() { return NOW.t > cueF(1, 0.3) && NOW.t < cueE(3) + 0.8; },
  draw(t) {
    const tOff = cueF(1, 0.3), lit = 1 - prog(t, tOff, 0.12), d = 1 - lit;
    let out = roomFront(lit) + dimDef(d);
    out += `<g filter="url(#dimf)">${pressHand(t, tOff, SWITCH_AT[0], SWITCH_AT[1] + 18)}</g>`;
    const eyes = d > 0.5 ? 'wide' : 'open';
    out += kidDim('S', t, 480, 900, { s: 0.5, start: -1, n: 1, bubble: false, eyes, look: d > 0.5 ? [0, -2] : [6, -7] });
    out += kidDim('B', t, 680, 900, { s: 0.5, start: -1, n: 0, eyes, look: d > 0.5 ? [0, -2] : [5, -8] });
    out += pop(text(0, 0, 'パチッ', { size: 84, w: 900, fill: LO.rayIn }), t, tOff, 1590, 320, { end: tOff + 1.3 });
    // ひかりは どこへ？
    const qO = win(t, cue(3) + 0.2, cueE(3) + 0.9, 0.4);
    if (qO > 0) {
      [[700, 250], [640, 620], [1130, 600], [1500, 300], [1340, 740]].forEach(([x, y], i) => {
        const k = eo(prog(t, cue(3) + 0.3 + i * 0.15, 0.7));
        out += `<line x1="960" y1="212" x2="${lerp(960, x, k)}" y2="${lerp(212, y, k)}" stroke="${LO.rayIn}" stroke-width="7" stroke-dasharray="6 20" stroke-linecap="round" opacity="${0.4 * qO}"/>`;
        out += pop(text(0, 0, '？', { size: 70, w: 900, fill: LO.rayIn }), t, cue(3) + 0.9 + i * 0.15, x, y, { end: cueE(3) + 0.9 });
      });
      out += g(text(0, 0, 'ひかりは どこへ？', { size: 100, w: 900, fill: '#fff6d0' }), { x: 960, y: 460, o: qO, s: lerp(0.92, 1, eo(prog(t, cue(3) + 0.2, 0.5))) });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">でんきを <tspan fill="${C.ochre}">けす</tspan>と、</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして へやが <tspan fill="#3a4c8a">くらく</tspan> なるの？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = `<rect x="-200" y="-70" width="180" height="140" rx="18" fill="${LO.wall}" stroke="#e6d3aa" stroke-width="5"/>` + ceilLamp(-110, -70, 16, 1, 0.42) +
        `<rect x="20" y="-70" width="180" height="140" rx="18" fill="#1b2440"/>` + ceilLamp(110, -70, 16, 0, 0.42) +
        `<path d="M -8 -12 L 8 0 L -8 12" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += pop(ic, t, t0 + 1.8, 960, 820);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ひかりは どこへ いった？', { size: 84, w: 900 }), t, 0.3, 900, 210);
    const opts = [['①', 'スイッチの なかに もどった'], ['②', 'かべや ものに すいこまれた'], ['③', 'まどから そとへ にげた']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow(END_SWAP ? 'S' : 'B', t, 1700, 900, { s: 0.72, start: 0.1, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ものが みえるのは、ひかりが はねかえって めに はいるから。はねかえらない ひかりは すいこまれる
SCENES.push({
  id: 'see',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const tB = cue(4) - 0.45;
    // A でんきゅう → りんご → め
    const aO = 1 - prog(t, tB, 0.4);
    if (aO > 0) {
      const on = prog(t, cue(0) + 0.3, 0.25), hit = prog(t, cue(1) + 0.85, 0.3);
      let a = '';
      if (on > 0) for (let i = 0; i < 12; i++) {
        const an = i / 12 * Math.PI * 2 + 0.26; if (Math.sin(an) > 0.6) continue;
        const r1 = 116, r2 = 146 + Math.sin(t * 5 + i) * 10;
        a += `<line x1="${400 + Math.cos(an) * r1}" y1="${265 + Math.sin(an) * r1}" x2="${400 + Math.cos(an) * r2}" y2="${265 + Math.sin(an) * r2}" stroke="${LO.ray}" stroke-width="9" stroke-linecap="round" opacity="${0.85 * on}"/>`;
      }
      a += bulbIcon(400, 300, 1, on);
      a += `<rect x="660" y="716" width="580" height="26" rx="10" fill="${LO.wood}"/><rect x="700" y="742" width="22" height="92" fill="${LO.woodD}"/><rect x="1178" y="742" width="22" height="92" fill="${LO.woodD}"/>`;
      a += appleIcon(950, 630, 0.95, 0.1 + 0.9 * hit);
      a += g(eyeIcon(1), { x: 1520, y: 330 });
      a += ray(486, 352, 858, 588, { k: eo(prog(t, cue(1) + 0.2, 0.8)), w: 14 });
      a += ray(1036, 578, 1400, 384, { k: eo(prog(t, cue(2) + 0.2, 0.9)), w: 14 });
      a += pop(badge('じぶんで ひかる', { fill: C.ochre, size: 40 }), t, cue(0) + 1.0, 400, 500);
      a += pop(badge('ひかりを はねかえす', { fill: C.accent, size: 40 }), t, cue(1) + 1.3, 950, 800);
      a += pop(badge('みえた！', { fill: C.blueUi, size: 46 }), t, cueF(2, 0.55), 1520, 480);
      a += pop(text(0, 0, 'ぜんぶ はねかえる…？', { size: 68, w: 900, fill: C.redUi }), t, cue(3) + 0.3, 1040, 190);
      out += g(a, { o: aO });
    }
    // B はっぱ（みどりだけ はねかえす）と、しろ・くろ
    const bO = prog(t, tB + 0.25, 0.4);
    if (bO > 0) {
      let b = leafIcon(470, 570, 1, -8);
      const cols = [LIGHT.red, LIGHT.green, LIGHT.blue];
      const S0 = [[150, 235], [245, 210], [340, 185]], E0 = [[352, 540], [447, 515], [542, 490]];
      const inK = eo(prog(t, cue(4) + 0.2, 0.9)), tR = cueF(4, 0.3), tA = cueF(4, 0.62);
      cols.forEach((c, i) => {
        const ab = i !== 1 ? prog(t, tA, 0.9) : 0;   // すいこまれる いろは、せんが ちぢんで きえる
        const [sx, sy] = S0[i], [ex, ey] = E0[i];
        if (ab < 1) b += ray(lerp(sx, ex, eo(ab)), lerp(sy, ey, eo(ab)), ex, ey, { k: ab > 0 ? 1 : inK, w: 14 * (1 - ab * 0.5), col: c, inner: mix(c, '#ffffff', 0.6), o: 1 - ab * 0.5, head: ab < 0.6 });
        if (i !== 1 && ab > 0 && ab < 1) b += `<circle cx="${ex}" cy="${ey}" r="${8 + 34 * (1 - ab)}" fill="none" stroke="${c}" stroke-width="6" opacity="${1 - ab}"/>`;
      });
      b += ray(447, 515, 760, 262, { k: eo(prog(t, tR, 0.8)), w: 14, col: LIGHT.green, inner: mix(LIGHT.green, '#ffffff', 0.6) });
      b += pop(badge('みどりだけ はねかえす', { fill: '#2f8f46', size: 38 }), t, tR + 0.7, 700, 190);
      b += pop(badge('ほかの いろは すいこむ', { fill: C.muted, size: 38 }), t, tA + 0.5, 470, 770);
      out += g(b, { x: lerp(330, 0, eio(prog(t, cue(5) - 0.6, 0.7))), o: bO });
    }
    const wO = prog(t, cue(5) - 0.1, 0.4);
    if (wO > 0) {
      let w = `<line x1="985" y1="240" x2="985" y2="800" stroke="${C.line}" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/>`;
      const sheet = (cx, fill, stroke) => `<rect x="${cx - 150}" y="490" width="300" height="190" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="5" filter="url(#shadow)"/>`;
      // しろ：はねかえす
      w += sheet(1250, '#ffffff', '#d9d2c2') + text(1250, 587, 'しろ', { size: 60, w: 900, fill: C.muted });
      const wi = eo(prog(t, cue(5) + 0.3, 0.6)), wr = eo(prog(t, cue(5) + 0.9, 0.6));
      [-70, 70].forEach(dx => {
        w += ray(1250 + dx - 60, 260, 1250 + dx, 484, { k: wi, w: 12 });
        w += ray(1250 + dx, 484, 1250 + dx + 60, 260, { k: wr, w: 12 });
      });
      w += pop(badge('はねかえす', { fill: C.blueUi, size: 40 }), t, cue(5) + 1.3, 1250, 760);
      // くろ：すいこんで ねつに
      const tK = cueF(5, 0.42), kO = prog(t, tK - 0.3, 0.4);
      if (kO > 0) {
        let k = sheet(1640, '#2a2a2e', '#111111') + text(1640, 587, 'くろ', { size: 60, w: 900, fill: '#f4efe2' });
        const ki = eo(prog(t, tK, 0.6)), ab = prog(t, tK + 0.7, 0.8);
        [-70, 70].forEach(dx => {
          const sx = 1640 + dx - 60, ex = 1640 + dx;
          if (ab < 1) k += ray(lerp(sx, ex, eo(ab)), lerp(260, 484, eo(ab)), ex, 484, { k: ab > 0 ? 1 : ki, w: 12 * (1 - ab * 0.5), o: 1 - ab * 0.5, head: ab < 0.6 });
          if (ab > 0 && ab < 1) k += `<circle cx="${ex}" cy="484" r="${8 + 30 * (1 - ab)}" fill="none" stroke="${LO.ray}" stroke-width="6" opacity="${1 - ab}"/>`;
        });
        k += heatW(1640, 476, { h: 120, n: 3, t, o: prog(t, tK + 1.1, 0.5), s: 1.3 });
        k += pop(badge('すいこんで ねつに', { fill: LO.heat, size: 40 }), t, tK + 1.5, 1640, 760);
        w += g(k, { o: kO });
      }
      out += g(w, { o: wO });
    }
    return out;
  },
});

// 4. ひかりは、ものすごく はやい（1びょうで ちきゅう 7しゅうはん）
SCENES.push({
  id: 'speed', night: true,
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.night}"/>` + stars(23, 70) + topBadge(true);
    out += `<path d="M 0 915 Q 330 850 760 905 T 1920 890 L 1920 1080 L 0 1080 Z" fill="${C.night2}"/>`;
    // ビューン
    const z0 = 1 - prog(t, cue(1) - 0.2, 0.3);
    if (z0 > 0) [330, 540, 250, 640, 430].forEach((y, i) => {
      const ts = cue(0) + 0.3 + i * 0.62, k = prog(t, ts, 0.3); if (k <= 0) return;
      const x = lerp(-200, 2200, k), fade = 1 - prog(t, ts + 0.3, 1.0);
      out += `<line x1="-50" y1="${y}" x2="${Math.min(x, 1980)}" y2="${y}" stroke="${LO.ray}" stroke-width="10" stroke-linecap="round" opacity="${0.8 * fade * z0}"/>`;
      if (k < 1) out += ballG(x, y, LO.rayIn, 16);
    });
    out += pop(badge('ひかりは とっても はやい', { fill: C.ochre, size: 46 }), t, cue(0) + 0.5, 960, 190, { end: cue(1) - 0.1 });
    // ちきゅうを まわる
    const eK = prog(t, cue(1) - 0.1, 0.5);
    if (eK > 0) {
      const EX = 900, EY = 440, ta = cueF(1, 0.12), tb = cueE(1) + 0.3;
      const p = prog(t, ta, tb - ta), th = p * 7.5 * 2 * Math.PI, c = Math.cos(-0.2), s = Math.sin(-0.2);
      const pos = a => { const x = Math.cos(a) * 300, y = Math.sin(a) * 105; return [EX + x * c - y * s, EY + x * s + y * c, Math.sin(a) < 0]; };
      let bk0 = '', fr0 = '';
      for (let j = 0; j <= 48; j++) {   // みち（てんせん）
        const [x, y, bk] = pos(j / 48 * Math.PI * 2), el = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${LO.rayIn}" opacity="0.35"/>`;
        if (bk) bk0 += el; else fr0 += el;
      }
      if (p > 0) for (let j = 13; j >= 0; j--) {
        const a = th - j * 0.11; if (a < 0) continue;
        const [x, y, bk] = pos(a), el = j ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${15 - j}" fill="${LO.ray}" opacity="${(1 - j / 14).toFixed(2)}"/>` : ballG(x, y, LO.rayIn, 17);
        if (bk) bk0 += el; else fr0 += el;
      }
      out += g(bk0 + earthIcon(EX, EY, 150) + fr0, { o: eK });
      const n = Math.floor(th / (2 * Math.PI) + 1e-6);
      const lab = p >= 1 ? 'ちきゅうを 7しゅうはん' : n >= 1 ? `${n}しゅう` : '';
      if (lab) out += text(EX, 730, lab, { size: p >= 1 ? 68 : 76, w: 900, fill: LO.rayIn });
      // 1びょうの とけい
      const swO = Math.min(eK, 1 - prog(t, cue(3) - 0.5, 0.4));
      if (swO > 0) {
        const a2 = p * 2 * Math.PI, ex = Math.sin(a2) * 100, ey = -Math.cos(a2) * 100;
        let sw = `<rect x="-16" y="-150" width="32" height="34" rx="7" fill="#cfd6e4"/><circle r="116" fill="#fffdf6" stroke="#cfd6e4" stroke-width="14"/>`;
        sw += p >= 1 ? `<circle r="100" fill="${LO.rayIn}" opacity="0.75"/>` : p > 0 ? `<path d="M 0 0 L 0 -100 A 100 100 0 ${p > 0.5 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)} Z" fill="${LO.rayIn}" opacity="0.75"/>` : '';
        for (let i = 0; i < 12; i++) sw += `<line x1="0" y1="-98" x2="0" y2="-84" stroke="#9aa3b2" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30})"/>`;
        sw += `<line x1="0" y1="10" x2="0" y2="-88" stroke="${C.red}" stroke-width="9" stroke-linecap="round" transform="rotate(${p * 360})"/><circle r="10" fill="${C.ink}"/>`;
        sw += text(0, 190, '1びょう', { size: 64, w: 900, fill: '#fff' });
        out += g(sw, { x: 1470, y: 320, o: swO });
      }
    }
    out += kidShow('S', t, 300, 888, { s: 0.5, start: cue(1) + 0.3, n: 0 });
    // へやの なかは ほんの いっしゅん
    const rk = prog(t, cue(3) - 0.1, 0.4);
    if (rk > 0) {
      let c = card(640, 440) + `<rect x="-250" y="-180" width="500" height="260" rx="10" fill="${LO.wall}" stroke="#8a6f55" stroke-width="12"/>` + ceilLamp(0, -174, 26, 1, 0.45);
      const P = [[0, -112], [244, -20], [70, 74], [-244, -40], [-130, -174]], cum = polyCum(P), L = cum[cum.length - 1];
      const cyc = ((t - cue(3) + 20) % 1.2) / 1.2, k = clamp(cyc / 0.1), o = 1 - clamp((cyc - 0.45) / 0.5);
      if (t > cue(3) + 0.3) c += `<path d="${polyD(polySlice(P, 0, L * k))}" fill="none" stroke="${LO.ray}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
      c += text(0, 150, 'へやの なかは ほんの いっしゅん', { size: 35, w: 900 });
      out += g(c, { x: 1500, y: 430, o: rk, s: lerp(0.94, 1, eo(rk)) });
    }
    return out;
  },
});

// 5. スイッチを きると、あたらしい ひかりが こなくなる
SCENES.push({
  id: 'switch',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const tOff = cueF(1, 0.3), on = t < tOff;
    const tau = on ? t : tOff + 0.1 * (1 - Math.exp(-(t - tOff) / 0.1));   // きった しゅんかんで、じかんを とめる
    const k = 1 - 0.9 * prog(t, tOff, 0.15);
    // でんせん
    out += `<path d="M 1600 334 L 1600 92 L ${RB.lx} 92 L ${RB.lx} 124" fill="none" stroke="${on ? '#e0b030' : '#9aa0aa'}" stroke-width="7" stroke-linejoin="round"/>`;
    out += roomBox(k) + `<g opacity="${on ? 1 : 0.95}">${pulses(tau, tOff)}</g>` + roomBoxThings(k, on ? 1 : 0);
    out += g(text(0, 0, 'スイッチ', { size: 44, w: 900 }), { x: 1600, y: 596, o: prog(t, 0.3, 0.4) });
    out += wallSwitch(1600, 440, on, 1.7) + pressHand(t, tOff, 1600, 474);
    out += pop(text(0, 0, 'パチッ', { size: 72, w: 900, fill: C.redUi }), t, tOff, 1460, 250, { end: tOff + 1.2 });
    const l0 = win(t, cue(0) + 0.8, tOff, 0.3), l1 = prog(t, tOff + 0.3, 0.4);
    out += g(text(0, -26, 'あたらしい ひかりが', { size: 42, w: 900 }) + text(0, 30, 'つぎつぎ でる', { size: 46, w: 900, fill: C.ochre }), { x: 1600, y: 730, o: l0 });
    out += g(text(0, -26, 'あたらしい ひかりは', { size: 42, w: 900 }) + text(0, 30, 'もう でない', { size: 46, w: 900, fill: C.redUi }), { x: 1600, y: 730, o: l1 });
    const tS = cueF(2, 0.45);
    out += pop(badge('のこって いた ひかり', { fill: C.ochre, size: 44 }), t, cue(2) + 0.2, 680, 440, { end: tS });
    out += pop(badge('じかんを うんと ゆっくりに', { fill: C.blueUi, size: 46, pad: 40 }), t, tS + 0.1, 680, 440);
    return out;
  },
});

// 6. あたる たびに すいこまれて、ねつなどに かわる
SCENES.push({
  id: 'bounce',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += roomBox(0.1) + roomBoxThings(0.1, 0);
    const L = FEAT_C[FEAT_C.length - 1], ta = cue(0) + 0.3, tb = cueF(1, 0.85);
    const d = L * prog(t, ta, tb - ta), heat = prog(t, cue(3), 0.5);
    const at = dd => polySlice(FEAT, dd, dd + 0.01)[0] || FEAT[FEAT.length - 1];
    // とおった あと（はねかえる たびに ほそく）
    FEAT_W.forEach((w, i) => {
      const a = FEAT_C[i], b = FEAT_C[i + 1]; if (d <= a) return;
      const pts = polySlice(FEAT, a, Math.min(d, b)); if (pts.length < 2) return;
      const o = 1 - 0.55 * heat;
      out += `<path d="${polyD(pts)}" fill="none" stroke="${LO.ray}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/><path d="${polyD(pts)}" fill="none" stroke="${LO.rayIn}" stroke-width="${w * 0.36}" stroke-linecap="round" opacity="${o}"/>`;
    });
    // あたった ところ：すいこまれる
    FEAT_N.forEach(([nx, ny], i) => {
      const th = ta + (tb - ta) * FEAT_C[i + 1] / L, age = t - th; if (age < 0) return;
      const [hx, hy] = FEAT[i + 1], w = FEAT_W[i];
      const rk = clamp(age / 0.6);
      if (rk < 1) out += `<circle cx="${hx}" cy="${hy}" r="${14 + 50 * rk}" fill="none" stroke="${LO.rayIn}" stroke-width="6" opacity="${1 - rk}"/>`;
      for (let j = 0; j < 5; j++) {   // かべの なかへ はいって いく つぶ
        const pk = clamp((age - j * 0.08) / 0.7); if (pk <= 0 || pk >= 1) continue;
        const sp = (j - 2) * 15;
        out += `<circle cx="${hx + nx * 34 * pk - ny * sp}" cy="${hy + ny * 34 * pk + nx * sp}" r="${(3 + w * 0.3) * (1 - pk)}" fill="${LO.ray}"/>`;
      }
      // しみこんだ あと → ねつ
      const col = mix(LO.ray, LO.heat, heat);
      out += `<ellipse cx="${hx + nx * 14}" cy="${hy + ny * 14}" rx="${nx ? 12 : 30 + w}" ry="${nx ? 30 + w : 12}" fill="${col}" opacity="${0.75 * clamp(age / 0.5)}"/>`;
      if (heat > 0) out += heatW(hx - nx * 26, hy - ny * 8 + (ny < 0 ? 22 : -18), { h: 64, n: 3, t: t + i, o: prog(t, cue(3) + i * 0.25, 0.4), dir: ny < 0 ? 1 : -1 });
    });
    // さきっぽ
    if (d > 0 && d < L) { const [x, y] = at(d); let seg = FEAT_C.findIndex((c, i) => i > 0 && d <= c) - 1; out += ballG(x, y, LO.rayIn, FEAT_W[Math.max(0, seg)] * 0.6 + 5); }
    // みぎの らん
    out += pop(badge('スローモーション', { fill: C.blueUi, size: 40 }), t, 0.3, 1600, 200, { end: cue(4) - 0.2 });
    const c1 = win(t, cue(1) + 0.2, cue(3) - 0.1, 0.3);
    out += g(card(560, 180) + text(0, -34, 'あたる たびに', { size: 42, w: 900 }) + text(0, 30, 'すこしずつ すいこまれる', { size: 42, w: 900, fill: C.ochre }), { x: 1600, y: 380, o: c1 });
    const c3 = win(t, cue(3) + 0.2, cue(4) - 0.1, 0.3);
    out += g(card(560, 150) + heatW(-214, 34, { h: 60, n: 3, t, s: 1 }) + text(44, 2, 'ねつなどに かわる', { size: 46, w: 900, fill: LO.heat }), { x: 1600, y: 380, o: c3 });
    // なつの くろい ふく
    const c4 = prog(t, cue(4) - 0.1, 0.4);
    if (c4 > 0) {
      let c = card(580, 470) + sunDisc(-200, -150, 40, 0, { glow: 0.5 });
      c += ray(-150, -128, -66, -70, { w: 9 }) + ray(-146, -160, 30, -112, { w: 9 });
      c += `<path d="M -70 -100 L -134 -68 L -156 -12 L -104 6 L -86 -26 L -86 96 L 86 96 L 86 -26 L 104 6 L 156 -12 L 134 -68 L 70 -100 Q 0 -66 -70 -100 Z" fill="#2a2a2e" stroke="#111" stroke-width="4" stroke-linejoin="round" transform="translate(30 0)"/>`;
      c += heatW(30, -104, { h: 56, n: 5, t, o: prog(t, cue(4) + 0.8, 0.4), s: 1.1 }) + heatW(206, -20, { h: 50, n: 2, t: t + 2, o: prog(t, cue(4) + 1.0, 0.4) });
      c += text(0, 170, 'なつの くろい ふくと おなじ', { size: 38, w: 900 });
      out += g(c, { x: 1600, y: 390, o: c4, s: lerp(0.94, 1, eo(c4)) });
    }
    out += kidShow('B', t, 1780, 900, { s: 0.5, start: cue(1) + 0.6, n: 0, side: 'left', size: 40 });
    return out;
  },
});

// 7. かがみの へやでも、100まんぶんの 4びょう
const MR = { x0: 250, x1: 1010, y0: 210, y1: 800 };
const MR_TOP = [[310, 250], [MR.x1, 296], [MR.x0, 344], [MR.x1, 392], [MR.x0, 440]];
const MR_BOT = [[MR.x0, 640], [MR.x1, 688], [MR.x0, 736], [640, 760]];
SCENES.push({
  id: 'mirror',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const bk = prog(t, 0.2, 0.5);
    // かがみの へや
    let m = `<rect x="${MR.x0 - 34}" y="${MR.y0 - 34}" width="${MR.x1 - MR.x0 + 68}" height="${MR.y1 - MR.y0 + 68}" rx="16" fill="${LO.mirrorD}"/>`;
    m += `<rect x="${MR.x0 - 22}" y="${MR.y0 - 22}" width="${MR.x1 - MR.x0 + 44}" height="${MR.y1 - MR.y0 + 44}" rx="8" fill="${LO.mirror}"/>`;
    m += `<rect x="${MR.x0}" y="${MR.y0}" width="${MR.x1 - MR.x0}" height="${MR.y1 - MR.y0}" fill="#243052"/>`;
    // かがみの きらり
    const sh = ((t * 0.35) % 1);
    [[MR.x0 - 11, 0], [MR.x1 + 11, 0.5]].forEach(([x, ph]) => { const yy = lerp(MR.y0, MR.y1 - 90, (sh + ph) % 1); m += `<line x1="${x}" y1="${yy}" x2="${x}" y2="${yy + 90}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>`; });
    [[0.2, MR.y0 - 11], [0.7, MR.y1 + 11]].forEach(([f, y]) => { const xx = lerp(MR.x0, MR.x1 - 120, f); m += `<line x1="${xx}" y1="${y}" x2="${xx + 120}" y2="${y}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>`; });
    out += g(m, { o: bk });
    out += g(text(630, 138, 'かべが ぜんぶ かがみの へや（ながさ 5メートルの たとえ）', { size: 36, w: 900 }), { o: prog(t, cue(0) + 0.5, 0.4) });
    // のこった ひかり
    const t1 = cue(1) + 0.6, t2 = cueF(1, 0.42), t3 = cueF(1, 0.55), t4 = cueF(1, 0.78);
    const cT = polyCum(MR_TOP), LT = cT[cT.length - 1], dT = LT * prog(t, t1, t2 - t1);
    const wT = [18, 17.5, 17, 16.5];
    wT.forEach((w, i) => {
      if (dT <= cT[i]) return;
      const pts = polySlice(MR_TOP, cT[i], Math.min(dT, cT[i + 1])); if (pts.length < 2) return;
      out += `<path d="${polyD(pts)}" fill="none" stroke="${LO.ray}" stroke-width="${w}" stroke-linecap="round"/><path d="${polyD(pts)}" fill="none" stroke="${LO.rayIn}" stroke-width="${w * 0.36}" stroke-linecap="round"/>`;
    });
    const sO = win(t, cue(0) + 1.2, t1 + 0.1, 0.3);
    if (sO > 0) out += g(ballG(0, 0, LO.rayIn, 18), { x: MR_TOP[0][0], y: MR_TOP[0][1] + Math.sin(t * 4) * 4, o: sO });
    if (dT > 0 && dT < LT) { const [x, y] = polySlice(MR_TOP, dT, dT + 0.01)[0]; out += ballG(x, y, LO.rayIn, 16); }
    [['97%', 1, 1118], ['94%', 2, 142], ['91%', 3, 1118]].forEach(([s, i, x]) => {
      out += pop(text(0, 0, s, { size: 52, w: 900, fill: C.ochre }), t, t1 + (t2 - t1) * cT[i] / LT, x, MR_TOP[i][1]);
    });
    // なんかいも なんかいも … やく 200かい
    [0, 1, 2].forEach(i => { out += pop(`<circle r="9" fill="${LO.ray}" opacity="${0.9 - i * 0.25}"/>`, t, t2 + 0.15 + i * 0.15, 630, 480 + i * 34); });
    out += pop(badge('やく 200かい はねかえると…', { fill: C.ochre, size: 38 }), t, t3 - 0.5, 630, 590);
    const cB = polyCum(MR_BOT), LB = cB[cB.length - 1], dB = LB * prog(t, t3, t4 - t3);
    [3.2, 2.6, 2].forEach((w, i) => {
      if (dB <= cB[i]) return;
      const pts = polySlice(MR_BOT, cB[i], Math.min(dB, cB[i + 1])); if (pts.length < 2) return;
      out += `<path d="${polyD(pts)}" fill="none" stroke="${LO.ray}" stroke-width="${w}" stroke-linecap="round" opacity="${0.85 - i * 0.25}"/>`;
    });
    out += pop(text(0, 0, '0.2%', { size: 50, w: 900, fill: C.redUi }), t, t4, 1122, 736);
    out += pop(text(0, 0, 'のこり', { size: 34, w: 900, fill: C.redUi }), t, t4, 1122, 690);
    // みぎの らん
    const X = 1530;
    // よく はねかえす かがみ（たとえの きまり）
    const m0 = win(t, cueF(0, 0.4), cue(1) + 0.1, 0.3);
    if (m0 > 0) {
      let c = card(600, 360) + `<rect x="-36" y="-150" width="72" height="190" rx="12" fill="${LO.mirrorD}"/><rect x="-24" y="-138" width="48" height="166" rx="6" fill="${LO.mirror}"/><line x1="-8" y1="-120" x2="-8" y2="-70" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
      const rk = eo(prog(t, cueF(0, 0.4) + 0.4, 0.6)), rk2 = eo(prog(t, cueF(0, 0.4) + 1.0, 0.6));
      c += ray(-250, -130, -40, -56, { k: rk, w: 13 }) + ray(-40, -56, -250, 18, { k: rk2, w: 12.5 });
      c += text(0, 86, 'あたった ひかりの', { size: 38, w: 900 }) + text(0, 138, '97% を はねかえす かがみ', { size: 40, w: 900, fill: C.blueUi });
      out += g(c, { x: X, y: 440, o: m0 });
    }
    // のこりの ひかり（ぼうグラフ）
    const g0 = win(t, cue(1) + 0.2, cue(2) - 0.1, 0.3);
    if (g0 > 0) {
      let c = card(640, 560) + text(0, -230, 'のこりの ひかり', { size: 42, w: 900 });
      const rows = [['さいしょ', 100, '100%', cue(1) + 0.3], ['1かい', 97, '97%', t1 + (t2 - t1) * cT[1] / LT], ['2かい', 94, '94%', t1 + (t2 - t1) * cT[2] / LT], ['3かい', 91, '91%', t1 + (t2 - t1) * cT[3] / LT], ['やく 200かい', 0.2, '0.2%', t4]];
      rows.forEach(([lab, v, vs, ts], i) => {
        const y = -150 + i * 78 + (i === 4 ? 44 : 0), k = eo(prog(t, ts, 0.4)); if (k <= 0) return;
        const wv = Math.max(4, 220 * v / 100) * k, last = i === 4;
        c += g(text(-286, y, lab, { size: last ? 30 : 34, w: 900, anchor: 'start', fill: last ? C.redUi : C.ink }) +
          `<rect x="-44" y="${y - 20}" width="${wv}" height="40" rx="${Math.min(10, wv / 2)}" fill="${LO.ray}"/>` +
          text(-44 + wv + 14, y + 1, vs, { size: 36, w: 900, anchor: 'start', fill: last ? C.redUi : C.ochre }), { o: k });
      });
      [0, 1, 2].forEach(i => { c += g(`<circle cx="-30" cy="${126 + i * 18}" r="6" fill="${LO.ray}"/>`, { o: prog(t, t2 + 0.15 + i * 0.15, 0.2) }); });
      out += g(c, { x: X, y: 490, o: g0 });
    }
    out += pop(card(620, 200) + text(0, -50, 'かかる じかんは', { size: 36, w: 700, fill: C.muted }) + text(0, 22, '100まんぶんの 4びょう', { size: 50, w: 900, fill: C.redUi }), t, cue(2) + 0.2, X, 290);
    const blink = ((t - cue(3) + 20) % 1.3) < 0.16;
    const eye = blink ? `<path d="M -60 0 Q 0 30 60 0" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>` : eyeIcon(0.5);
    out += pop(card(620, 170) + g(eye, { x: -215 }) + text(60, -30, 'まばたきより', { size: 40, w: 900 }) + text(60, 28, 'ずっと みじかい', { size: 46, w: 900, fill: C.blueUi }), t, cue(3) + 0.1, X, 490);
    // ふつうの へや
    const rk = prog(t, cue(4), 0.4);
    if (rk > 0) {
      let c = card(620, 200) + `<rect x="-284" y="-70" width="170" height="130" rx="6" fill="#243052" stroke="#8a6f55" stroke-width="10"/>`;
      const P = [[-275, -50], [-125, -24], [-285, 8], [-125, 36]], cum = polyCum(P), cyc = ((t - cue(4) + 20) % 1.6) / 1.6, dd = cum[3] * clamp(cyc / 0.5), fo = 1 - clamp((cyc - 0.7) / 0.3);
      [9, 4.5, 1.8].forEach((w, i) => { if (dd <= cum[i]) return; const pts = polySlice(P, cum[i], Math.min(dd, cum[i + 1])); if (pts.length > 1) c += `<path d="${polyD(pts)}" fill="none" stroke="${LO.ray}" stroke-width="${w}" stroke-linecap="round" opacity="${fo}"/>`; });
      c += text(80, -36, 'ふつうの へやは', { size: 40, w: 900 }) + text(80, 28, 'もっと はやい', { size: 50, w: 900, fill: C.ochre });
      out += g(c, { x: X, y: 705, o: rk, s: lerp(0.94, 1, eo(rk)) });
    }
    return out;
  },
});

// 8. まどを しめても、くらく なる
SCENES.push({
  id: 'window',
  get night() { return NOW.t > cueF(0, 0.6); },
  draw(t) {
    const tOff = cueF(0, 0.6), lit = 1 - prog(t, tOff, 0.12), d = 1 - lit;
    const shut = eio(prog(t, cue(0) + 0.1, 0.9));
    let out = roomFront(lit, { shut }) + dimDef(d);
    out += `<g filter="url(#dimf)">${pressHand(t, tOff, SWITCH_AT[0], SWITCH_AT[1] + 18)}</g>`;
    out += pop(badge('まどを ぴったり しめた', { fill: C.blueUi, size: 40 }), t, cue(0) + 1.0, 400, 620, { end: tOff + 0.1 });
    out += pop(text(0, 0, 'パチッ', { size: 84, w: 900, fill: LO.rayIn }), t, tOff, 1590, 320, { end: tOff + 1.3 });
    // そとへ にげた？ → ちがう
    const tX = cueF(1, 0.24), tIn = cueF(1, 0.45);
    const eO = win(t, cue(1), 99, 0.3) * (1 - 0.55 * prog(t, tX + 0.3, 0.4));
    if (eO > 0) {
      const k = eo(prog(t, cue(1) + 0.1, 0.7));
      out += `<line x1="900" y1="230" x2="${lerp(900, 640, k)}" y2="${lerp(230, 330, k)}" stroke="${LO.ray}" stroke-width="12" stroke-dasharray="26 18" stroke-linecap="round" opacity="${eO}"/>`;
      out += g(text(0, 0, 'そとへ にげた？', { size: 50, w: 900, fill: '#fff6d0' }), { x: 400, y: 612, o: eO * prog(t, cue(1) + 0.4, 0.3) });
    }
    const xk = prog(t, tX, 0.25);
    if (xk > 0) out += g(cross(0, 0, 0.75), { x: 760, y: 284, o: xk, s: lerp(1.5, 1, eo(xk)) }) + g(`<line x1="-190" y1="0" x2="190" y2="0" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, { x: 400, y: 614, o: xk });
    // へやの なかで すいこまれた
    const T = [[1120, 520, 0], [1330, 470, 0], [820, 470, 0], [1090, 800, 1], [690, 610, 0], [1640, 250, 0]];
    T.forEach(([x, y, fl], i) => {
      const ts = tIn + i * 0.14, k = eo(prog(t, ts, 0.5)), ab = prog(t, ts + 0.6, 0.7);
      const a = Math.atan2(y - 212, x - 960), sx = 960 + Math.cos(a) * 110, sy = 212 + Math.sin(a) * 110;
      if (k > 0 && ab < 1) out += ray(lerp(sx, x, eo(ab)), lerp(sy, y, eo(ab)), x, y, { k: ab > 0 ? 1 : k, w: 11 * (1 - ab * 0.5), o: 1 - ab * 0.4, head: ab < 0.6 });
      if (ab > 0 && ab < 1) out += `<circle cx="${x}" cy="${y}" r="${8 + 30 * (1 - ab)}" fill="none" stroke="${LO.ray}" stroke-width="6" opacity="${1 - ab}"/>`;
      out += heatW(x, y - 6, { h: 52, n: 3, t: t + i, o: prog(t, ts + 0.9, 0.4) });
    });
    out += pop(badge('へやの なかで すいこまれた', { fill: C.ochre, size: 44 }), t, tIn + 1.1, 960, 690);
    return out;
  },
});

// 9. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'かべや ものに すいこまれた', { size: 60, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ひかりは とても はやい', C.blueUi], ['あたる たびに すいこまれる', C.ochre], ['ねつなどに かわる', LO.heat]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const moon = `<circle r="50" fill="#1b2440"/><path d="M 12 -30 a 30 30 0 1 0 22 44 a 24 24 0 1 1 -22 -44 Z" fill="#ffe9a8"/>`;
      const items = [
        [moon, 'よる、おとなに でんきを けして もらう', C.ink],
        [g(eyeIcon(0.42), {}), 'すわって まって、かぐが みえるまで かぞえる', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'スイッチは おとなが。くらい ときは あるかない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 370 + i * 150);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1640, 300, { s: 0.8 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「でんき」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
