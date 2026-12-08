// みのまわり図鑑 動画「みずの なかでは、どうして おはなし できないの？」（みずの なかの こえ）
// 出どころ：everyday-trivia trivia/voice-underwater.md（絵の見本：assets/figures-underwater-voice.js、メモ：ideas/notes/underwater-voice.md）
// 色の約束：こえ＝オレンジの なみ、はねかえった おと＝あお、くうき＝しろ、みず＝みずいろ、あわ＝しろい まる

// ---------- みずの なかの こえの 道具 ----------
const UV = {
  voice: '#f08a2c', voiceDk: '#b8601a', back: '#3f7fc4', backDk: '#2a5f9c',
  water: '#c4e6f4', water2: '#8fcbe8', waterDk: '#3f86b0', air: '#ffffff', airLn: '#8fb0c4',
  skin: '#f6d6bd', skinLn: '#d9a888', skinSh: '#ecc0a2', cheek: '#f2a99a', hair: '#4b3226', ink: '#3a2a22',
  suit: '#5f9e86', suitDk: '#4f8873', trunks: '#35657f',
  lung: '#f4b6bd', lungDk: '#cf7f8b', tube: '#fde9e4', tubeLn: '#c98a90', fold: '#e2604e', foldDk: '#b8402e',
  wall: '#fdf3e0', wallLn: '#f1e4c8', tile: '#eef3f5', tileLn: '#c9d6dc', deck: '#eadfc6', deckDk: '#cdb98c',
  boat: '#d9604c', boatDk: '#a8402e', gog: '#35657f',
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
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// ふちどりの ある 大きな 文字
const big = (x, y, str, size, fill, { o = 1, r = 0, s = 1, stroke = '#fff', sw = 14 } = {}) => g(text(0, 0, str, { size, w: 900, fill, extra: `stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` }), { x, y, o, r, s });
// ギザギザの ふちの ことば（「ブルブル」など。キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
// おれ線の道具
const polyLen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function polyAt(P, s) {
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= L || i === P.length - 2) { const k = clamp(s / (L || 1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
    s -= L;
  }
  return P[P.length - 1];
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// ぶつかった ところの ほし（k: 0〜1 で ひろがって きえる）
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');

// こえの なみ：(cx, cy) から deg の むきに ひろがる 弧。半径 rmin〜rmax の あいだだけ かく。off（px）を ふやすと そとへ すすむ
function waves(cx, cy, deg, { rmin = 30, rmax = 300, rf = null, gap = 40, span = 56, col = UV.voice, w = 10, off = 0, o = 1, fade = 0.85 } = {}) {
  if (o <= 0.01 || rmax <= rmin) return '';
  const a0 = (deg - span / 2) * Math.PI / 180, a1 = (deg + span / 2) * Math.PI / 180, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
  const R = (rf || rmax) - rmin; let s = '';
  for (let r = rmin + (((off - rmin) % gap) + gap) % gap; r <= rmax; r += gap) {
    const u = (r - rmin) / R, op = o * Math.min(1, (r - rmin) / (gap * 0.7) + 0.1) * (1 - fade * u);
    if (op <= 0.02) continue;
    s += `<path d="M ${(cx + r * c0).toFixed(1)} ${(cy + r * s0).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r * c1).toFixed(1)} ${(cy + r * s1).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;
  }
  return s;
}
// まっすぐ すすむ なみ（たての 弧が x0 から x1 へ すすむ）。dist（px）＝ いちばん 前の なみが すすんだ きょり
function fronts(x0, x1, y, h, { col = UV.voice, w = 14, gap = 90, dist = 1e9, o = 1, fadeTo = 1 } = {}) {
  const dir = Math.sign(x1 - x0), len = Math.abs(x1 - x0); let s = '';
  if (dist <= 0) return '';
  for (let d = ((dist % gap) + gap) % gap; d <= Math.min(len, dist); d += gap) {
    const x = x0 + dir * d, u = d / len, op = o * Math.min(1, d / 60 + 0.1) * lerp(1, fadeTo, u) * Math.min(1, (len - d) / 40 + 0.25);
    s += `<path d="M ${x.toFixed(1)} ${y - h} Q ${(x + dir * h * 0.4).toFixed(1)} ${y} ${x.toFixed(1)} ${y + h}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;
  }
  return s;
}
// あわ
const bub = (x, y, r, o = 1) => o <= 0.01 ? '' : `<g opacity="${o.toFixed(2)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" fill-opacity="0.88" stroke="${UV.waterDk}" stroke-width="${Math.max(2, r * 0.16).toFixed(1)}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.32).toFixed(1)}" r="${(r * 0.24).toFixed(1)}" fill="#fff"/></g>`;
// (x, y) から top まで のぼる あわの れつ（t0〜t1 の あいだに 生まれる）
function bubbles(t, t0, t1, x, y, top, { dt = 0.16, speed = 170, seed = 0, rmin = 8, rmax = 22, dx = 60 } = {}) {
  let s = '';
  const n0 = Math.max(0, Math.floor((t - t0 - (y - top) / (speed * 0.7) - 0.5) / dt)), n1 = Math.floor((Math.min(t, t1) - t0) / dt);
  for (let i = n0; i <= n1; i++) {
    const age = t - (t0 + i * dt); if (age < 0) continue;
    const r = rmin + rnd(i + seed, 1) * (rmax - rmin), sp = speed * (0.7 + 0.6 * rnd(i + seed, 2));
    const by = y - age * sp; if (by < top + r) continue;
    const bx = x + (rnd(i + seed, 3) - 0.3) * dx * Math.min(1, age * 2) + Math.sin(age * 5 + i) * 8 + age * 14;
    s += bub(bx, by, r * Math.min(1, 0.4 + age * 2), Math.min(1, (by - top - r) / 40));
  }
  return s;
}
// みず：すいめんが y=top（top=0 なら ぜんぶ みずの なか）。上は かべ
const surfY = (x, t, top) => top + 7 * Math.sin(x / 110 + t * 1.5) + 4 * Math.sin(x / 47 - t * 1.1);
function surfPts(t, top, x0, x1) { const a = []; for (let x = x0; x < x1; x += 40) a.push(`${x} ${surfY(x, t, top).toFixed(1)}`); a.push(`${x1} ${surfY(x1, t, top).toFixed(1)}`); return a.join(' L '); }
function waterBg(t, top = 0, { id = 'wb', x0 = 0, x1 = 1920, sky = false } = {}) {
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient>`;
  if (top > 0) {
    s += `<rect width="1920" height="${top + 30}" fill="${sky ? '#eef8fc' : UV.wall}"/>`;
    if (!sky) {
      for (let x = 80; x < 1920; x += 160) s += `<line x1="${x}" y1="0" x2="${x}" y2="${top + 30}" stroke="${UV.wallLn}" stroke-width="4"/>`;
      for (let y = top - 130; y > 0; y -= 140) s += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="${UV.wallLn}" stroke-width="4"/>`;
    }
    s += `<path d="M ${surfPts(t, top, x0, x1)} L ${x1} 1080 L ${x0} 1080 Z" fill="url(#${id})"/>`;
  } else s += `<rect x="${x0}" width="${x1 - x0}" height="1080" fill="url(#${id})"/>`;
  for (let i = 0; i < 6; i++) { const x = x0 + 150 + i * 330 + Math.sin(t * 0.5 + i) * 30; if (x > x1 - 60) break; s += `<path d="M ${x} ${top} L ${x + 90} ${top} L ${x - 70} 1080 L ${x - 230} 1080 Z" fill="#fff" opacity="0.09"/>`; }
  return s;
}
// およぐ こに かぶせる みずの いろと、すいめんの 線
function waterTop(t, top, { x0 = 0, x1 = 1920, tint = 0.2 } = {}) {
  const p = surfPts(t, top, x0, x1);
  return `<path d="M ${p} L ${x1} 1080 L ${x0} 1080 Z" fill="${UV.water2}" opacity="${tint}"/><path d="M ${p}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.95"/>`;
}

// キャラクターの あたまだけ（まん中が 0,0）。who: 'S' おねえちゃん / 'B' おとうと。id は 1コマの 中で かぶらない 名前
function kidHead(who, t, id, { eyes = 'open', mouth = 'smile', talk = 0, look = [0, 0] } = {}) {
  const S = who === 'S', hy = S ? 360 : 282, hr = S ? 92 : 88;
  const hop = S ? Math.sin(t * 2.2) * 3 : Math.sin(t * 2.6 + 1) * 3;  // からだの ゆれを 止める
  return `<clipPath id="${id}"><circle cx="0" cy="${-hy}" r="${hr + (S ? 5 : 1)}"/>${S ? `<rect x="40" y="${-hy - 120}" width="150" height="200"/>` : `<rect x="-112" y="${-hy - 22}" width="224" height="62"/><rect x="-20" y="${-hy - 136}" width="62" height="56"/>`}</clipPath>` +
    `<g transform="translate(0 ${hy})"><g clip-path="url(#${id})">${S ? sister(t, { eyes, mouth, talk, look, hop }) : brother(t, { eyes, mouth, talk, look, hop })}</g></g>`;
}
// みずぎの こ（あたまの まん中が 0,0。かおは しょうめん）。arm: 'down' | 'cup'（くちの よこに 手）| 'wave' | 'shrug' | 'ok' | 'thumb'
function swimmer(who, t, id, { eyes = 'open', mouth = 'smile', talk = 0, look = [0, 0], arm = 'down', kick = 1, goggles = true } = {}) {
  const S = who === 'S', hr = S ? 92 : 88, ey = S ? 4 : 6, eg = S ? 34 : 32, sk = UV.skin;
  const k = Math.sin(t * 3.2) * 12 * kick, sy = hr + 18;
  const limb = (P, w = 26) => `<path d="M ${P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ')}" fill="none" stroke="${sk}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = limb([[-22, sy + 110], [-30 - k, sy + 185], [-26 - k * 1.6, sy + 250]], 28) + limb([[22, sy + 110], [30 + k, sy + 185], [26 + k * 1.6, sy + 250]], 28);
  if (S) s += `<path d="M -46 ${sy - 16} Q 0 ${sy - 30} 46 ${sy - 16} L 52 ${sy + 118} Q 0 ${sy + 146} -52 ${sy + 118} Z" fill="${UV.suit}"/><circle cx="-22" cy="${sy + 50}" r="6" fill="${UV.suitDk}"/><circle cx="20" cy="${sy + 84}" r="6" fill="${UV.suitDk}"/><circle cx="26" cy="${sy + 30}" r="6" fill="${UV.suitDk}"/>`;
  else s += `<rect x="-46" y="${sy - 22}" width="92" height="132" rx="34" fill="${sk}"/><rect x="-48" y="${sy + 62}" width="96" height="74" rx="22" fill="${UV.trunks}"/>`;
  const dn = [[-44, sy], [-80, sy + 52], [-88, sy + 104 + k * 0.4]], dnR = [[44, sy], [80, sy + 52], [88, sy + 104 - k * 0.4]];
  const up = [[44, sy], [118, sy + 26], [150, sy - 44]];
  const A = {
    down: [dn, dnR], cup: [[[-44, sy], [-106, sy + 34], [-100, sy - 46]], [[44, sy], [106, sy + 34], [100, sy - 46]]],
    wave: [dn, [[44, sy], [112, sy - 10], [130 + Math.sin(t * 9) * 16, sy - 98]]],
    shrug: [[[-44, sy], [-108, sy + 34], [-150, sy - 14]], [[44, sy], [108, sy + 34], [150, sy - 14]]],
    ok: [dn, up], thumb: [dn, up],
  }[arm] || [dn, dnR];
  A.forEach(P => { s += limb(P) + `<circle cx="${P[2][0].toFixed(1)}" cy="${P[2][1].toFixed(1)}" r="17" fill="${sk}"/>`; });
  if (arm === 'thumb') s += `<rect x="141" y="${sy - 92}" width="18" height="46" rx="9" fill="${sk}" stroke="${UV.skinLn}" stroke-width="3"/><circle cx="150" cy="${sy - 44}" r="20" fill="${sk}" stroke="${UV.skinLn}" stroke-width="3"/>`;
  if (arm === 'ok') s += `<circle cx="140" cy="${sy - 66}" r="14" fill="none" stroke="${UV.skinLn}" stroke-width="15"/><circle cx="140" cy="${sy - 66}" r="14" fill="none" stroke="${sk}" stroke-width="9"/><path d="M 156 ${sy - 58} L 176 ${sy - 96} M 162 ${sy - 50} L 190 ${sy - 78}" stroke="${sk}" stroke-width="11" stroke-linecap="round"/>`;
  s += kidHead(who, t, id, { eyes, mouth, talk, look });
  if (goggles) s += `<path d="M ${-hr + 3} ${ey - 5} L ${-eg - 24} ${ey} M ${eg + 24} ${ey} L ${hr - 3} ${ey - 5}" stroke="${UV.gog}" stroke-width="10" stroke-linecap="round"/>` +
    [-1, 1].map(d => `<ellipse cx="${d * eg}" cy="${ey}" rx="27" ry="24" fill="#d8f0fa" fill-opacity="0.3" stroke="${UV.gog}" stroke-width="7"/>`).join('') + `<path d="M ${-eg + 27} ${ey} L ${eg - 27} ${ey}" stroke="${UV.gog}" stroke-width="7"/>`;
  return s;
}

// よこがお（みぎむき・ポニーテール）。あたまの まん中が 0,0、半径 170。
//   m: くちの あき（0〜1）。cut: くうきの みち（くち・のど）を 見せる。air: みちの 色。body: むね。lung: はいも 見せる。fold: せいたいの すきま（0〜1）
function profile(t, { m = 0.5, cut = true, air = UV.tube, body = false, lung = false, fold = 1, breath = 0 } = {}) {
  const sk = UV.skin, ln = UV.skinLn;
  let s = '';
  if (body) s += `<path d="M -75 250 Q -250 262 -292 400 L -304 900 L 262 900 L 240 400 Q 214 268 55 250 Z" fill="${UV.suit}" stroke="${UV.suitDk}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M -138 -90 Q -262 -96 -268 20 Q -270 110 -222 150 Q -236 60 -200 4 Q -178 -34 -134 -40 Z" fill="${UV.hair}"/>`;
  s += `<path d="M -78 120 L -78 268 L 58 268 L 58 120 Z" fill="${sk}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<circle r="170" fill="${sk}" stroke="${ln}" stroke-width="5"/>`;
  s += `<path d="M 163 -48 Q 206 -12 176 16 Q 170 20 164 22" fill="${sk}" stroke="${ln}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M -166 40 Q -198 -150 -30 -181 Q 112 -190 163 -60 Q 90 -114 20 -102 Q -50 -88 -76 -10 Q -96 50 -146 76 Q -160 60 -166 40 Z" fill="${UV.hair}"/>`;
  s += `<ellipse cx="-148" cy="-74" rx="14" ry="21" fill="${C.yellow}" transform="rotate(-40 -148 -74)"/>`;
  s += `<ellipse cx="-56" cy="18" rx="24" ry="34" fill="${UV.skinSh}" stroke="${ln}" stroke-width="4"/>`;
  s += `<ellipse cx="94" cy="-34" rx="13" ry="18" fill="${UV.ink}"/><circle cx="98" cy="-41" r="5" fill="#fff"/><path d="M 72 -70 Q 96 -84 120 -72" fill="none" stroke="${UV.hair}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<circle cx="62" cy="34" r="24" fill="${UV.cheek}" opacity="0.6"/>`;
  const uy = 80 - 22 * m, ly = 92 + 24 * m, yb = lung ? 334 : 264;
  if (lung) {
    s += `<rect x="-240" y="290" width="456" height="336" rx="44" fill="#fff6f0" stroke="${UV.suitDk}" stroke-width="5"/>`;
    const sc = 1 - 0.05 * breath;
    s += `<g transform="translate(-10 480) scale(${sc}) translate(10 -480)"><path d="M -50 372 Q -150 340 -196 440 Q -226 550 -190 596 Q -110 616 -50 590 Z" fill="${UV.lung}" stroke="${UV.lungDk}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M 30 372 Q 130 340 176 440 Q 206 550 170 596 Q 90 616 30 590 Z" fill="${UV.lung}" stroke="${UV.lungDk}" stroke-width="5" stroke-linejoin="round"/></g>`;
    const br = `M -10 326 Q -36 384 -104 410 M -10 326 Q 16 384 84 410`;
    s += `<path d="${br}" fill="none" stroke="${UV.tubeLn}" stroke-width="40" stroke-linecap="round"/><path d="${br}" fill="none" stroke="${air}" stroke-width="32" stroke-linecap="round"/>`;
  }
  if (cut) {
    s += `<path d="M 20 ${yb} L 20 150 Q 22 124 60 122 Q 110 122 152 ${ly} L 152 ${uy} Q 90 46 14 58 Q -40 66 -40 130 L -40 ${yb}" fill="${air}" stroke="${UV.tubeLn}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<line x1="151" y1="${uy + 4}" x2="151" y2="${ly - 4}" stroke="${air}" stroke-width="14"/>`;
    s += `<path d="M 38 121 Q 92 ${102 + 6 * m} 140 ${ly - 5} Q 92 124 40 124 Z" fill="#f2a09a"/>`;
    const gp = 2 + 15 * fold;
    s += `<path d="M -40 186 L ${-10 - gp} 205 L -40 224 Z" fill="${UV.fold}" stroke="${UV.foldDk}" stroke-width="3" stroke-linejoin="round"/><path d="M 20 186 L ${-10 + gp} 205 L 20 224 Z" fill="${UV.fold}" stroke="${UV.foldDk}" stroke-width="3" stroke-linejoin="round"/>`;
  } else s += m > 0.05 ? `<ellipse cx="140" cy="88" rx="12" ry="${6 + 16 * m}" fill="#8e3b33"/>` : `<path d="M 128 84 Q 142 96 156 86" fill="none" stroke="${UV.ink}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
}
// くうきの つぶ（おれ線 P の 上を すすむ。よこがおと 同じ 座標で つかう）
function airDots(t, P, n, speed, { r = 9, o = 1, s0 = 0, s1 = null, spread = 0, ph = 0 } = {}) {
  const Ln = polyLen(P), a = s0, b = s1 === null ? Ln : s1; let s = '';
  for (let i = 0; i < n; i++) {
    const u = (((t * speed + i / n + ph) % 1) + 1) % 1, d = lerp(a, b, u), [x, y] = polyAt(P, d);
    const op = o * Math.min(1, u * 8, (1 - u) * 5);
    s += `<circle cx="${x.toFixed(1)}" cy="${(y + Math.sin(i * 2.7) * spread * u).toFixed(1)}" r="${r}" fill="#fff" stroke="${UV.airLn}" stroke-width="3" opacity="${clamp(op).toFixed(2)}"/>`;
  }
  return s;
}
// うえから 見た せいたい（まん中が 0,0、半径 R）。open: ひだの すきま（0〜1）
function foldsTop(t, R, open, { flow = 0 } = {}) {
  const w = R * (0.03 + 0.3 * open), ya = -R * 0.6, yb = R * 0.6, ym = 0;
  let s = `<circle r="${R}" fill="#f4b9b0"/><circle r="${R * 0.84}" fill="#ee9f97"/>`;
  s += `<path d="M 0 ${ya} Q ${-w * 0.9} ${ym} ${-w} ${yb} Q 0 ${yb + R * 0.1} ${w} ${yb} Q ${w * 0.9} ${ym} 0 ${ya} Z" fill="#6e2a24"/>`;
  if (flow > 0) for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; s += `<circle cx="${(Math.sin(i * 2.1) * w * 0.45).toFixed(1)}" cy="${lerp(ya * 0.3, yb * 0.8, rnd(i, 7)).toFixed(1)}" r="${(5 + 13 * u).toFixed(1)}" fill="#fff" stroke="${UV.airLn}" stroke-width="3" opacity="${(flow * Math.sin(Math.PI * u)).toFixed(2)}"/>`; }
  [-1, 1].forEach(d => { s += `<path d="M 0 ${ya} Q ${d * w * 0.9} ${ym} ${d * w} ${yb} L ${d * (w + R * 0.2)} ${yb} Q ${d * (w * 0.9 + R * 0.24)} ${ym} ${d * R * 0.05} ${ya - R * 0.04} Z" fill="#fff5ef" stroke="#d98f86" stroke-width="5" stroke-linejoin="round"/>`; });
  return s;
}
// 手の あいず（まん中が 0,0）
const handThumb = () => `<rect x="-22" y="60" width="64" height="60" fill="${UV.skin}" stroke="${UV.skinLn}" stroke-width="6"/>` +
  `<rect x="-60" y="-98" width="42" height="110" rx="21" fill="${UV.skin}" stroke="${UV.skinLn}" stroke-width="6"/>` +
  `<rect x="-52" y="-14" width="110" height="92" rx="32" fill="${UV.skin}" stroke="${UV.skinLn}" stroke-width="6"/><rect x="-54" y="-4" width="34" height="30" fill="${UV.skin}"/>` +
  `<path d="M 4 10 H 50 M 4 32 H 52 M 4 54 H 48" stroke="${UV.skinLn}" stroke-width="5" stroke-linecap="round"/>`;
const handOk = () => `<rect x="2" y="62" width="60" height="58" fill="${UV.skin}" stroke="${UV.skinLn}" stroke-width="6"/>` +
  [[-14, 0], [8, 18], [30, 44]].map(([a, dx]) => `<rect x="${dx - 4}" y="-104" width="30" height="120" rx="15" fill="${UV.skin}" stroke="${UV.skinLn}" stroke-width="6" transform="rotate(${a} ${dx + 11} 16)"/>`).join('') +
  `<circle cx="32" cy="36" r="46" fill="${UV.skin}" stroke="${UV.skinLn}" stroke-width="6"/><rect x="10" y="-6" width="56" height="40" fill="${UV.skin}"/>` +
  `<circle cx="-34" cy="-6" r="30" fill="none" stroke="${UV.skinLn}" stroke-width="36"/><circle cx="-34" cy="-6" r="30" fill="none" stroke="${UV.skin}" stroke-width="24"/>`;
// ふね（すいめんに うかぶ。ふねの そこの まん中が 0,0。スクリューは 右うしろ）
function boatG(t) {
  const ry = 6 + 12 * Math.abs(Math.sin(t * 14));
  return `<line x1="128" y1="20" x2="150" y2="58" stroke="${C.housing}" stroke-width="8" stroke-linecap="round"/><ellipse cx="154" cy="64" rx="9" ry="${ry.toFixed(1)}" fill="#7d7b74" stroke="${C.housing}" stroke-width="3"/>` +
    `<rect x="-60" y="-104" width="110" height="62" rx="10" fill="#fff" stroke="${UV.boatDk}" stroke-width="6"/><rect x="-42" y="-90" width="34" height="26" rx="5" fill="#bfe0f2"/><rect x="2" y="-90" width="34" height="26" rx="5" fill="#bfe0f2"/>` +
    `<path d="M -190 -44 H 180 L 142 30 H -136 Z" fill="${UV.boat}" stroke="${UV.boatDk}" stroke-width="6" stroke-linejoin="round"/><path d="M -176 -18 H 166" stroke="#fff" stroke-width="8" opacity="0.8"/>`;
}

// 予想の 3つ（正解は 3番）。2行に 分けて 書く
const OPTS = [['①', ['みずの なかでは、', 'おとが きえて しまうから']], ['②', ['みずが みみを ふさいで、', 'なにも きこえなく なるから']], ['③', ['こえの ふるえが、くうきと みずの', 'さかいめで はねかえるから']]];

// 1. つかみ：プールで もぐって「おーい」。ぶくぶく あわが 出るだけ
SCENES.push({
  id: 'hook',
  draw(t) {
    const TOP = 250, c0 = cue(0), c1 = cue(1), cb = cue(2), c3 = cue(3);
    const To = cueE(0) - 1.3;  // 「おーい」
    const d = eio(prog(t, c0 + 0.3, 1.3)) * (1 - eio(prog(t, cb - 1.2, 0.9)));
    const SX = 640, BX = 1380, SCL = 0.8, sy = lerp(180, 560, d) + Math.sin(t * 1.7) * 6 * d, by = lerp(188, 590, d) + Math.sin(t * 1.5 + 1) * 6 * d;
    const isUp = t > cb - 0.6, calling = t > To && t < c1 + 0.3, puzzled = t > c1 + 1.3;
    let out = waterBg(t, TOP, { id: 'wh' });
    out += g(swimmer('S', t, 'hs', { arm: calling ? 'cup' : isUp ? 'wave' : 'down', talk: calling ? 1 : 0, mouth: !isUp && t > c1 ? 'o' : 'smile', look: [8, 0], kick: d }), { x: SX, y: sy, s: SCL, r: 5 * d });
    out += g(swimmer('B', t, 'hb', { arm: puzzled && !isUp ? 'shrug' : 'down', eyes: puzzled && !isUp ? 'wide' : 'open', mouth: isUp ? (talking('B') ? 'open' : 'smile') : puzzled ? 'flat' : 'smile', look: [-8, 0], kick: d }), { x: BX, y: by, s: SCL, r: -4 * d });
    out += waterTop(t, TOP);
    // こえの なみ（すぐ きえる）と「おーい」
    out += waves(SX + 30, sy + 28, 0, { rmin: 60, rmax: 60 + 300 * eo(prog(t, To, 0.9)), gap: 46, span: 50, off: t * 150, o: win(t, To, c1 + 0.4, 0.3), fade: 1 });
    const oi = win(t, To, c1 + 0.5, 0.3);
    if (oi > 0) out += big(SX + 300 + Math.sin(t * 7) * 6, 500 + Math.cos(t * 5) * 5, 'おーい', 110, UV.voice, { o: oi, r: -6, s: lerp(0.6, 1, back(prog(t, To, 0.4))) });
    // あわ
    out += bubbles(t, To + 0.3, cb - 1.3, SX + 24, 590, TOP, { dt: 0.13, dx: 110, seed: 3 });
    out += pop(big(0, 0, 'ぶくぶく', 84, UV.waterDk), t, c1 + 0.7, SX + 330, 400, { end: cb - 1.1 });
    out += pop(big(0, 0, '？', 130, C.ochre), t, c1 + 1.5, BX + 10, 420, { end: cb - 1.1 });
    out += topBadge();
    // おとうとの 吹き出し（かおを 出してから）
    out += talkBubble('B', BX - 330, 112, BX - 56, by - 26);
    out += pop(big(0, 0, '？', 240, C.ochre), t, c3 + 1.6, 960, 590);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${UV.waterDk}">みずの なか</tspan>では、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${UV.voice}">おはなし</tspan> できないの？</text>`, { x: 960, y: 520, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = bub(-70, 30, 34) + bub(-10, -30, 24) + bub(40, 40, 18) + bub(20, -90, 14) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: 130, y: -10 });
      out += pop(ic, t, t0 + 1.8, 930, 720);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'みずの なかで、おはなしが とどかないのは どうして？', { size: 54, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.flatMap(([, a]) => a.map(s => fit(s, 1040, 46))));
    OPTS.forEach(([n, a], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, -27, a[0], { size: osz, w: 700, anchor: 'start' }) + text(-460, 29, a[1], { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(bub(-40, 30, 40) + bub(30, -40, 28) + bub(60, 50, 18) + bub(0, -110, 16) + text(130, -120, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 420);
    out += kidShow('B', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 680, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. こえは くうきで つくる：はいの くうきが、のどの「せいたい」の あいだを とおって、せいたいを ふるわせる
SCENES.push({
  id: 'voice',
  draw(t) {
    let out = paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const PX = 470, PY = 290, PS = 0.88, L = (x, y) => [PX + x * PS, PY + y * PS];
    const von = prog(t, c2 + 0.5, 0.3), vib = von > 0 ? 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 5) : 0;
    const fold = von > 0 ? 0.08 + 0.5 * vib : lerp(1, 0.4, eio(prog(t, c1 + 2.6, 1.0)));
    const flowO = prog(t, c0 + 1.6, 0.5), sp = t > c1 + 2.6 ? 0.32 : 0.2;
    let p = profile(t, { m: 0.3 + 0.55 * von, body: true, lung: true, fold, breath: 0.5 + 0.5 * Math.sin(t * 2) });
    const PA = [[-130, 520], [-96, 408], [-10, 330], [-10, 205], [-10, 122], [26, 92], [150, 86], [330, 86]];
    const PB = [[110, 520], [78, 408], [-10, 330], [-10, 205], [-10, 122], [26, 92], [150, 86], [330, 86]];
    p += airDots(t, PA, 6, sp, { o: flowO, spread: 30 }) + airDots(t, PB, 6, sp, { o: flowO, ph: 0.08, spread: -30 });
    out += g(p, { x: PX, y: PY, s: PS, o: prog(t, 0.2, 0.4) });
    // こえの なみ（くちから）
    const [mx, my] = L(160, 86);
    out += waves(mx, my, 0, { rmin: 30, rmax: 300, gap: 44, span: 54, off: t * 170, o: von });
    out += pop(lab(0, 0, 'こえ', 1, { col: UV.voiceDk, size: 50 }), t, c2 + 3.6, 800, 232);
    // ラベル
    const [lx, ly] = L(-150, 480);
    out += tag(lx, ly, 150, 560, 'はい', prog(t, c0 + 1.0, 0.3), { col: UV.lungDk, size: 46 });
    const [ax, ay] = L(-10, 285);
    out += tag(ax, ay, 820, 660, 'くうき', win(t, c0 + 2.6, c1 + 2.4, 0.3), { col: C.blueUi, size: 46 });
    const [fx, fy] = L(-10, 205);
    out += tag(fx, fy, 840, 548, 'せいたい', prog(t, c1 + 2.2, 0.3), { col: UV.foldDk, size: 46 });
    // うえから 見た せいたい（大きく）
    const ZX = 1410, ZY = 470, ZR = 232, zo = prog(t, c1 + 2.6, 0.5);
    if (zo > 0) {
      out += g(`<line x1="962" y1="540" x2="${ZX - ZR - 6}" y2="${ZY + 30}" stroke="${UV.foldDk}" stroke-width="5" stroke-dasharray="8 12" stroke-linecap="round"/>`, { o: zo });
      const sh = von > 0 ? Math.sin(t * 60) * 2.5 : 0;
      out += pop(g(foldsTop(t, ZR, von > 0 ? 0.04 + 0.42 * vib : lerp(1, 0.55, eio(prog(t, c1 + 4.0, 1.2))), { flow: von > 0 ? 0.6 : 1 }), { x: sh }) + `<circle r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`, t, c1 + 2.6, ZX, ZY, { d: 0.5 });
      out += pop(lab(0, 0, 'うえから みた のどの なか', 1, { col: C.blueUi, size: 40 }), t, c1 + 3.0, ZX, 170);
      out += tag(ZX - 74, ZY + 60, ZX - 150, 770, '2まいの ひだ', win(t, c1 + 3.6, cueE(2) + 0.2, 0.3), { col: UV.foldDk, size: 42 });
      out += tag(ZX + 4, ZY + 20, ZX + 190, 770, 'くうき', win(t, c1 + 4.4, c2 + 0.3, 0.3), { col: C.blueUi, size: 42 });
      out += burst(ZX + 240, 300, 'ブルブル', t, c2 + 0.9, { col: UV.voiceDk, size: 62, shake: 3, fill: '#fff3df' });
      // こどもの せいたいは 1びょうに やく300かい ふるえる（ボイス・ファウンデーション）
      out += pop(lab(0, 0, 'こどもは 1びょうに 300かい くらい', 1, { col: UV.voiceDk, size: 40 }), t, cueE(2) + 0.3, ZX, 770);
    }
    return out;
  },
});

// 4. みずの なかでは くうきが あわに なる
SCENES.push({
  id: 'bubbles',
  draw(t) {
    let out = paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1);
    const frame = (id, fill, inner, title, col) => `<clipPath id="${id}"><rect x="-420" y="-320" width="840" height="640" rx="36"/></clipPath><g clip-path="url(#${id})"><rect x="-420" y="-320" width="840" height="640" fill="${fill}"/>${inner}</g>` +
      `<rect x="-420" y="-320" width="840" height="640" rx="36" fill="none" stroke="${col}" stroke-width="8"/>` + g(badge(title, { fill: col, size: 44 }), { y: -320 });
    const HX = -170, HY = -10, HS = 0.8, MX = HX + 156 * HS, MY = HY + 86 * HS;
    const PM = [[-10, 264], [-10, 122], [26, 92], [150, 86], [560, 86]];
    // ひだり：くうきの なか
    let a = g(profile(t, { m: 0.85, body: true, fold: 0.2 + 0.3 * Math.sin(t * 31) ** 2 }) + airDots(t, PM, 9, 0.3, { spread: 70 }), { x: HX, y: HY, s: HS });
    a += waves(MX, MY, 0, { rmin: 34, rmax: 400, gap: 50, span: 60, off: t * 170, o: prog(t, 0.8, 0.4), w: 11 });
    a += tag(MX + 150, MY + 14, 150, 236, 'くうきを だしつづける', prog(t, c0 + 2.2, 0.3), { col: C.blueUi, size: 40 });
    a += g(lab(0, 0, 'こえ', 1, { col: UV.voiceDk, size: 46 }), { x: 270, y: -150, o: prog(t, c0 + 1.2, 0.3) });
    out += pop(frame('bf1', '#fffdf6', a, 'くうきの なか', C.ink), t, 0.3, 500, 480, { d: 0.5 });
    // みぎ：みずの なか
    const TOPL = -230;
    let b = `<linearGradient id="bwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient><rect x="-420" y="-320" width="840" height="90" fill="${UV.wall}"/><rect x="-420" y="${TOPL}" width="840" height="560" fill="url(#bwg)"/>`;
    b += g(profile(t, { m: 0.85, body: true, air: '#fff', fold: 0.2 + 0.3 * Math.sin(t * 31) ** 2 }) + airDots(t, PM, 4, 0.3, { s1: 420 }), { x: HX, y: HY + 40, s: HS });
    b += `<rect x="-420" y="${TOPL}" width="840" height="560" fill="${UV.water2}" opacity="0.18"/><path d="M -420 ${TOPL} Q -315 ${TOPL - 10 + Math.sin(t * 2) * 5} -210 ${TOPL} T 0 ${TOPL} T 210 ${TOPL} T 420 ${TOPL}" fill="none" stroke="#fff" stroke-width="9"/>`;
    b += bubbles(t, c1 - 0.2, 1e9, MX + 6, MY + 36, TOPL + 6, { dt: 0.15, dx: 150, seed: 11, rmax: 26 });
    b += pop(big(0, 0, 'ぶくぶく', 76, UV.waterDk), t, c1 + 2.6, 250, 20);
    b += g(lab(0, 0, 'あわに なって にげる', 1, { col: UV.waterDk, size: 42 }), { x: 170, y: 236, o: prog(t, c1 + 3.6, 0.3) });
    out += pop(frame('bf2', UV.water, b, 'みずの なか', UV.waterDk), t, c1 - 0.5, 1420, 480, { d: 0.5 });
    return out;
  },
});

// 5. さかいめで はねかえる：こえの ふるえは くちの なかの「くうき」で うまれる → まわりの「みず」へ うつれず、ほとんど はねかえる（1000の うち 1くらい）→ みずは おもくて おしにくい
const GRID_ONE = 9 * 50 + 31;
SCENES.push({
  id: 'boundary',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c6 = cue(6), c7 = cue(7);
    let out = '';
    // A：みずの なかの かお。くちの なかは くうき、まわりは みず
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      let a = waterBg(t, 0, { id: 'wba' });
      const HX = 430, HY = 400, HS = 1.2, LX = HX + 152 * HS, LY = HY + 86 * HS;
      a += g(swimmer('B', t, 'bfr', { look: [-9, 0], arm: t > c2 + 3.4 ? 'shrug' : 'down', mouth: t > c2 + 3.4 ? 'flat' : 'smile', eyes: t > c2 + 3.4 ? 'wide' : 'open' }), { x: 1640, y: 400 + Math.sin(t * 1.5) * 8, s: 0.55 });
      const vib = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 5);
      let h = profile(t, { m: 0.85, body: true, air: '#fff', fold: 0.1 + 0.4 * vib });
      // くちの なかの こえの なみ
      h += waves(-24, 92, 0, { rmin: 44, rmax: 168, gap: 30, span: 22, w: 7, off: t * 90, o: prog(t, c1 + 0.3, 0.4), fade: 0.2 });
      a += g(h, { x: HX, y: HY, s: HS });
      a += `<rect width="1920" height="1080" fill="${UV.water2}" opacity="0.1"/>`;
      a += bubbles(t, 0, c1 - 0.4, LX + 10, LY + 10, -40, { dt: 0.3, dx: 120, seed: 21 });
      a += pop(lab(0, 0, 'あわの ほかにも、わけが ある', 1, { col: UV.waterDk, size: 46 }), t, c0 + 0.5, 1160, 210, { end: c1 + 0.2 });
      a += tag(HX + 84 * HS, HY + 96 * HS, 600, 770, 'くちの なかは「くうき」', prog(t, c1 + 1.4, 0.3), { col: UV.voiceDk, size: 46 });
      a += pop(lab(0, 0, 'まわりは「みず」', 1, { col: UV.waterDk, size: 46 }), t, c2 + 1.6, 1180, 210);
      // ともだちへ（てんせんの やじるし）
      const k = eo(prog(t, c2 + 0.5, 1.4));
      if (k > 0) {
        const x2 = lerp(LX + 30, 1540, k), y2 = lerp(LY, 420, k);
        a += `<line x1="${LX + 30}" y1="${LY}" x2="${x2 - 20}" y2="${y2 + 2}" stroke="${UV.voice}" stroke-width="10" stroke-dasharray="6 22" stroke-linecap="round"/>` + arrow2(x2 - 30, y2 + 3, x2, y2, UV.voice, 10);
        a += g(lab(0, 0, 'ともだちへ', 1, { col: UV.voiceDk, size: 42 }), { x: 1090, y: 380, o: prog(t, c2 + 1.2, 0.3) });
      }
      const ro = prog(t, c2 + 3.2, 0.3);
      if (ro > 0) a += g(`<circle cx="${LX}" cy="${LY}" r="${58 + Math.sin(t * 6) * 6}" fill="none" stroke="${C.yellow}" stroke-width="10"/>`, { o: ro }) + tag(LX + 44, LY + 44, 1000, 640, 'ここで くうきから みずへ', ro, { col: C.ink, size: 44 });
      out += g(a, { o: aO });
    }
    // B：さかいめで はねかえる（ひだりが くうき、みぎが みず）
    const bO = win(t, c3 - 0.4, c6 - 0.3, 0.4);
    if (bO > 0) {
      let b = `<linearGradient id="wbb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient><rect width="960" height="1080" fill="#fffdf6"/><rect x="960" width="960" height="1080" fill="url(#wbb)"/>`;
      b += `<line x1="960" y1="0" x2="960" y2="1080" stroke="${UV.waterDk}" stroke-width="10"/>`;
      const T0 = c3 + 0.5, v = 400, dist = (t - T0) * v;
      b += fronts(110, 960, 292, 68, { dist });
      b += fronts(960, 110, 448, 68, { col: UV.back, dist: dist - 850 });
      b += fronts(960, 1560, 292, 52, { w: 5, o: 0.6, dist: dist - 850, fadeTo: 0 });
      for (let i = 0; i < 3; i++) { const u = ((dist - 850) / 90 + 0.02) % 1; if (dist > 850) b += impact(960, 292 + (i - 1) * 54, clamp(u * 1.6), C.yellow, 26); }
      b += g(lab(480, 165, 'くうき', 1, { col: C.ink, size: 50 }) + lab(1440, 165, 'みず', 1, { col: UV.waterDk, size: 50 }), { o: 1 });
      b += pop(badge('さかいめ', { fill: UV.waterDk, size: 46 }), t, c3 + 1.8, 960, 165);
      b += pop(lab(0, 0, 'ほとんど はねかえる', 1, { col: UV.backDk, size: 48 }), t, c3 + 4.4, 520, 610, { end: c5 - 0.3 });
      b += pop(lab(0, 0, 'とおるのは ほんの すこし', 1, { col: UV.voiceDk, size: 40 }), t, c3 + 5.6, 1440, 440, { end: c4 - 0.1 });
      // 1000の うち 1くらい
      if (t > c4 - 0.1) {
        let cd = card(820, 430) + text(0, -164, '1000の うち、とおりぬけるのは…', { size: 40, w: 900 });
        const sweep = prog(t, c4 + 0.9, 1.8), one = prog(t, c4 + 2.9, 0.3);
        for (let r = 0; r < 20; r++) for (let q = 0; q < 50; q++) {
          const i = r * 50 + q, x = -355 + q * 14.5, y = -116 + r * 13.6;
          if (i === GRID_ONE) continue;
          cd += `<circle cx="${x}" cy="${y.toFixed(1)}" r="5" fill="${q / 50 < sweep ? UV.back : '#cfd6da'}"/>`;
        }
        const ox = -355 + 31 * 14.5, oy = -116 + 9 * 13.6;
        cd += `<circle cx="${ox}" cy="${oy}" r="${5 + 5 * one}" fill="${one > 0 ? UV.voice : '#cfd6da'}"/>` + g(`<circle cx="${ox}" cy="${oy}" r="24" fill="none" stroke="${UV.voiceDk}" stroke-width="6"/>`, { o: one });
        cd += text(-190, 180, 'あお：はねかえる', { size: 34, w: 900, fill: UV.backDk }) + g(text(190, 180, 'オレンジ：1くらい', { size: 34, w: 900, fill: UV.voiceDk }), { o: one });
        b += pop(cd, t, c4, 1440, 590);
      }
      out += g(b, { o: bO });
      out += kidShow('K', t, 250, 850, { s: 0.62, start: c5 - 1.0, n: 0, end: c6 - 0.4 });
    }
    // C：かるい くうきが、おもい みずに ぶつかっても、みずは ほとんど うごかない
    const cO = prog(t, c6 - 0.3, 0.4);
    if (cO > 0) {
      let c = paperBg();
      c += pop(lab(0, 0, 'どうして はねかえる？', 1, { col: UV.backDk, size: 50 }), t, c6 - 0.1, 470, 180);
      c += `<rect x="160" y="760" width="1600" height="10" rx="5" fill="${C.line}"/>`;
      const T = 2.4, u = ((t - c6 - 0.4) / T % 1 + 1) % 1, hitK = u < 0.45 ? 0 : (u - 0.45) / 0.55;
      const bx = u < 0.45 ? lerp(420, 960, Math.pow(u / 0.45, 1.6)) : lerp(960, 420, eo(hitK));
      const jig = Math.sin(t * 40) * 3;
      const boxdx = u >= 0.45 ? 5 * Math.exp(-hitK * 9) * Math.cos(hitK * 40) + 5 * Math.exp(-hitK * 9) : 0;
      c += g(`<rect x="1040" y="290" width="470" height="470" rx="34" fill="${UV.water2}" stroke="${UV.waterDk}" stroke-width="9"/><path d="M 1080 380 q 40 -24 80 0 t 80 0 t 80 0 t 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>` + big(1275, 520, 'みず', 110, UV.waterDk), { x: boxdx });
      c += g(lab(1275, 660, 'ずっと おもい', 1, { col: UV.waterDk, size: 44 }), { o: prog(t, c6 + 3.2, 0.3) });
      c += g(`<circle r="80" fill="#fff" stroke="${UV.airLn}" stroke-width="8"/>` + text(0, 3, 'くうき', { size: 42, w: 900, fill: C.blueUi }), { x: bx + jig, y: 680 });
      c += g(lab(bx, 552, 'かるい', 1, { col: C.blueUi, size: 44 }), { o: prog(t, c6 + 2.0, 0.3) });
      if (u < 0.45) { if (bx < 860) c += arrow2(bx + 98, 680, bx + 168, 680, UV.voice, 10); } else if (hitK < 0.8) c += arrow2(bx - 98, 680, bx - 168, 680, UV.back, 10);
      c += impact(1040, 680, u >= 0.45 ? clamp(hitK * 2.2) : 0, C.yellow, 60);
      c += pop(lab(0, 0, 'おもい みずは、ほとんど うごかない', 1, { col: C.red, size: 44 }), t, c7 + 2.2, 1275, 214);
      out += g(c, { o: cO });
    }
    return out + topBadge();
  },
});

// 6. どっちむきも はねかえる（もぐった こと プールサイド）→ でも みずは おとを はやく つたえる → ふねの エンジンの おとは きこえる
SCENES.push({
  id: 'water',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c6 = cue(6);
    let out = '';
    // A：プール。みずの なかの おとは すいめんで したへ、プールサイドの こえは うえへ はねかえる
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const TOP = 420, DX = 1380;
      let a = waterBg(t, TOP, { id: 'wwa', x1: DX });
      a += `<rect x="${DX}" y="398" width="540" height="700" fill="${UV.deck}"/><rect x="${DX}" y="398" width="540" height="12" fill="${UV.deckDk}"/><rect x="${DX}" y="398" width="24" height="700" fill="${UV.tile}" stroke="${UV.tileLn}" stroke-width="3"/>`;
      const BXp = 560, BYp = 650, BS = 0.62, m1 = [BXp + 20, BYp + 26], call = t > c1 + 2.2;
      a += g(swimmer('B', t, 'wbr', { look: [8, -6], talk: t > c0 + 0.6 && t < c1 ? 1 : 0, arm: t > c1 + 5 ? 'shrug' : 'cup', mouth: t > c1 ? 'flat' : 'smile' }), { x: BXp, y: BYp + Math.sin(t * 1.5) * 6, s: BS });
      a += waterTop(t, TOP, { x1: DX });
      a += kidShow('S', t, 1640, 400, { s: 0.5, start: 0.1, n: 0, enter: 'pop', bubble: false, pose: call ? 'wave' : 'stand', mouth: call ? 'open' : 'smile', look: [-8, 7] });
      // みずの なかの おと：すいめんで したへ はねかえる
      const T1 = c0 + 0.8, d1 = (t - T1) * 420, P1 = [880, TOP];
      const R1 = Math.hypot(P1[0] - m1[0], P1[1] - m1[1]), g1 = Math.atan2(P1[1] - m1[1], P1[0] - m1[0]) * 180 / Math.PI;
      a += `<clipPath id="cw1"><rect x="0" y="${TOP + 8}" width="${DX}" height="700"/></clipPath><g clip-path="url(#cw1)">` +
        waves(m1[0], m1[1], g1, { rmin: 60, rmax: Math.min(R1, 60 + d1), rf: R1, gap: 50, span: 44, off: t * 150, fade: 0.1, o: t > T1 ? 1 : 0 }) +
        waves(m1[0], 2 * TOP - m1[1], -g1, { rmin: R1, rmax: Math.min(R1 + 400, 60 + d1), rf: R1 + 400, gap: 50, span: 44, col: UV.back, off: t * 150, fade: 0.7, o: t > T1 ? 1 : 0 }) + `</g>`;
      a += impact(P1[0], TOP, d1 > R1 - 60 ? clamp(((d1 - R1 + 60) / 50 % 3) / 1.2) : 0, C.yellow, 40);
      a += pop(lab(0, 0, 'したへ はねかえる', 1, { col: UV.backDk, size: 42 }), t, T1 + 2.2, 1080, 760);
      // プールサイドの こえ：すいめんで うえへ はねかえる
      const m2 = [1596, 242], T2 = c1 + 2.4, d2 = (t - T2) * 420, P2 = [1160, TOP];
      const R2 = Math.hypot(P2[0] - m2[0], P2[1] - m2[1]), g2 = Math.atan2(P2[1] - m2[1], P2[0] - m2[0]) * 180 / Math.PI;
      a += `<clipPath id="cw2"><rect x="0" y="0" width="1920" height="${TOP - 8}"/></clipPath><g clip-path="url(#cw2)">` +
        waves(m2[0], m2[1], g2, { rmin: 60, rmax: Math.min(R2, 60 + d2), rf: R2, gap: 50, span: 40, off: t * 150, fade: 0.1, o: t > T2 ? 1 : 0 }) +
        waves(m2[0], 2 * TOP - m2[1], -g2, { rmin: R2, rmax: Math.min(R2 + 420, 60 + d2), rf: R2 + 420, gap: 50, span: 40, col: UV.back, off: t * 150, fade: 0.7, o: t > T2 ? 1 : 0 }) + `</g>`;
      a += impact(P2[0], TOP, d2 > R2 - 60 ? clamp(((d2 - R2 + 60) / 50 % 3) / 1.2) : 0, C.yellow, 40);
      a += pop(lab(0, 0, 'うえへ はねかえる', 1, { col: UV.backDk, size: 42 }), t, T2 + 2.2, 700, 190);
      a += g(lab(250, 320, 'くうき', 1, { col: C.ink, size: 44 }) + lab(250, 520, 'みず', 1, { col: UV.waterDk, size: 44 }), { o: prog(t, 0.4, 0.4) });
      a += pop(big(0, 0, '？', 100, C.ochre), t, T2 + 3.4, BXp - 150, 560) + pop(big(0, 0, '？', 100, C.ochre), t, T2 + 3.6, 1790, 150);
      out += g(a, { o: aO });
    }
    // B：みずは おとを つたえない？ → ちがう。みずの なかの おとは、くうきの 4ばい いじょう はやい
    const bO = win(t, c2 - 0.4, c4 - 0.3, 0.4);
    if (bO > 0) {
      let b = paperBg();
      const qO = 1 - prog(t, c3 - 0.5, 0.4), Tn = cueE(2) - 1.5;
      if (qO > 0) {
        let q = pop(card(1300, 220) + text(0, 4, 'みずは、おとを つたえない？', { size: 76, w: 900 }), t, c2 + 0.2, 960, 400);
        q += g(cross(0, 0, 1.5), { x: 960, y: 400, o: prog(t, Tn, 0.2), s: lerp(1.5, 1, eo(prog(t, Tn, 0.3))) });
        q += pop(badge('じつは、ちがう！', { fill: C.red, size: 60, pad: 50 }), t, Tn + 0.3, 960, 640);
        b += g(q, { o: qO });
      }
      const rO = prog(t, c3 - 0.2, 0.4);
      if (rO > 0) {
        const X0 = 440, X1 = 1780, PXM = (X1 - X0) / 1500, Ts = c3 + 0.6, k = clamp((t - Ts) / 2.2);
        let r = pop(lab(0, 0, 'おとが 1びょうで すすむ きょり', 1, { col: C.ink, size: 46 }), t, c3, 960, 180);
        [['くうきの なか', 340, '#fff', C.ink, 350], ['みずの なか', 1500, UV.water, UV.waterDk, 570]].forEach(([nm, m, fill, col, y], i) => {
          r += `<rect x="${X0}" y="${y - 62}" width="${X1 - X0}" height="124" rx="26" fill="${fill}" stroke="${col}" stroke-width="5"/>` + text(X0 - 30, y + 2, nm, { size: 46, w: 900, fill: col, anchor: 'end' });
          const xe = X0 + m * PXM * k;
          if (k > 0) r += `<rect x="${X0 + 8}" y="${y - 30}" width="${Math.max(0, xe - X0 - 8)}" height="60" rx="14" fill="#f9c690"/>` + fronts(xe - 84, xe, y, 44, { gap: 28, w: 9, dist: 84 + ((t * 60) % 28) });
          r += g(i === 0 ? text(X0 + m * PXM + 40, y + 2, 'やく 340メートル', { size: 46, w: 900, fill: UV.voiceDk, anchor: 'start' }) : big(X0 + 660, y + 2, 'やく 1500メートル', 46, UV.voiceDk), { o: prog(t, Ts + 2.3 + i * 0.2, 0.3) });
        });
        r += pop(badge('みずの なかは、4ばい いじょう はやい！', { fill: UV.waterDk, size: 54, pad: 48 }), t, Ts + 2.9, 960, 750);
        b += g(r, { o: rO });
      }
      out += g(b, { o: bO });
    }
    // C：ふねの エンジンの おとは、もぐって いても きこえる → こまるのは くうきから みずへの のりかえ
    const cO = prog(t, c4 - 0.3, 0.4);
    if (cO > 0) {
      let c = paperBg();
      const seaO = 1 - prog(t, c6 - 0.4, 0.4);
      if (seaO > 0) {
        const SY = -150;
        let s = `<linearGradient id="wsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient><rect x="-620" y="-320" width="1240" height="640" fill="#eef8fc"/><rect x="-620" y="${SY}" width="1240" height="480" fill="url(#wsg)"/>`;
        s += cloud(-380, -250, 0.5) + cloud(330, -262, 0.42);
        const bob = Math.sin(t * 2) * 4, EX = -300 + 154, EY = SY + 64;
        const DXd = 250, DYd = 150, gd = Math.atan2(DYd - 20 - EY, DXd - 40 - EX) * 180 / Math.PI, Rd = Math.hypot(DXd - 40 - EX, DYd - 20 - EY);
        s += g(swimmer('B', t, 'wdv', { look: [-8, -7], eyes: 'wide', mouth: 'o', arm: t > c4 + 3.2 ? 'ok' : 'down' }), { x: DXd, y: DYd + Math.sin(t * 1.5) * 5, s: 0.5 });
        s += `<rect x="-620" y="${SY}" width="1240" height="480" fill="${UV.water2}" opacity="0.18"/>`;
        s += waves(EX, EY, gd, { rmin: 30, rmax: Math.min(Rd - 50, 30 + (t - c4 - 0.6) * 400), rf: Rd, gap: 44, span: 50, off: t * 160, fade: 0.25, o: t > c4 + 0.6 ? 1 : 0 });
        s += g(boatG(t), { x: -300, y: SY + bob });
        s += `<path d="M -620 ${SY} Q -520 ${SY - 9} -420 ${SY} T -220 ${SY} T -20 ${SY} T 180 ${SY} T 380 ${SY} T 580 ${SY} T 780 ${SY}" fill="none" stroke="#fff" stroke-width="9"/>`;
        s += pop(big(0, 0, 'ブルルル', 66, UV.voiceDk, { r: -6 }), t, c4 + 0.8, -430, 10);
        s += tag(EX, EY, 80, -240, 'ふねの エンジンの おと', prog(t, c4 + 1.8, 0.3), { col: UV.voiceDk, size: 40 });
        s += pop(lab(0, 0, 'きこえる！', 1, { col: UV.voiceDk, size: 48 }), t, c4 + 3.4, 30, 246);
        c += g(`<clipPath id="sea"><rect x="-620" y="-320" width="1240" height="640" rx="36"/></clipPath><g clip-path="url(#sea)">${s}</g><rect x="-620" y="-320" width="1240" height="640" rx="36" fill="none" stroke="${UV.waterDk}" stroke-width="8"/>`, { x: 760, y: 476, o: seaO, s: lerp(0.94, 1, eo(prog(t, c4 - 0.3, 0.5))) });
      }
      // まとめ：くうき → みず は にがて。みずの なかは よく つたわる
      const sO = prog(t, c6 - 0.2, 0.4);
      if (sO > 0) {
        const box = (x, y, str, fill, col) => `<rect x="${x - 150}" y="${y - 75}" width="300" height="150" rx="30" fill="${fill}" stroke="${col}" stroke-width="7"/>` + text(x, y + 3, str, { size: 60, w: 900, fill: col });
        let s = '';
        const r1 = prog(t, c6 + 0.2, 0.3), r2 = prog(t, c6 + 3.0, 0.3);
        s += g(box(300, 330, 'くうき', '#fff', C.ink) + box(900, 330, 'みず', UV.water, UV.waterDk) + fronts(470, 600, 318, 30, { gap: 34, w: 8, dist: 130 + (t * 70) % 34 }) + fronts(600, 470, 384, 26, { gap: 34, w: 7, col: UV.back, dist: 130 + (t * 70) % 34 }) + arrow2(630, 330, 730, 330, C.muted, 12) + g(cross(0, 0, 0.42), { x: 660, y: 330 }), { o: r1 });
        s += pop(lab(0, 0, 'のりかえが にがて', 1, { col: C.red, size: 50 }), t, c6 + 1.2, 1340, 330);
        s += g(box(300, 590, 'みず', UV.water, UV.waterDk) + box(900, 590, 'みず', UV.water, UV.waterDk) + fronts(470, 730, 590, 44, { gap: 34, w: 9, dist: (t * 110) % 34 + 238 }) + g(okIcon(), { x: 600, y: 506, s: 1.4 }), { o: r2 });
        s += pop(lab(0, 0, 'はやく つたわる', 1, { col: C.accent, size: 50 }), t, c6 + 3.6, 1340, 590);
        c += g(s, { o: sO });
      }
      out += g(c, { o: cO });
      out += kidShow('S', t, 1670, 850, { s: 0.52, start: c5 - 1.0, n: 1 });
    }
    return out + topBadge();
  },
});

// 7. きく みみも こまる → だから ダイバーは てで はなす
SCENES.push({
  id: 'ear',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = '';
    // A：みみを みずに 入れると、わたを つめた ように ちいさく きこえる
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      const TOP = 170, KX = 760, KY = 520, KS = 1.05, cot = back(prog(t, c0 + 3.4, 0.5));
      let a = waterBg(t, TOP, { id: 'wea', sky: true }) + cloud(900, 96, 0.5) + cloud(1840, 70, 0.4);
      a += g(swimmer('B', t, 'ebr', { look: [6 + Math.sin(t * 1.3) * 3, -3], mouth: t > c0 + 3.6 ? 'flat' : 'smile', eyes: 'open', arm: 'down', kick: 0.6 }), { x: KX, y: KY + Math.sin(t * 1.4) * 6, s: KS });
      a += `<rect x="0" y="${TOP + 14}" width="1920" height="920" fill="${UV.water2}" opacity="0.16"/>`;
      const EX = 1490 + 154, EY = TOP + 64, ear = [KX + 100 * KS, KY + 8 * KS], gd = Math.atan2(ear[1] - EY, ear[0] - EX) * 180 / Math.PI, Rd = Math.hypot(ear[0] - EX, ear[1] - EY);
      a += waves(EX, EY, gd, { rmin: 30, rmax: Math.min(Rd - 40, 30 + (t - 0.5) * 420), rf: Rd, gap: 50, span: 44, off: t * 160, fade: 0.15, w: 11 });
      a += g(boatG(t), { x: 1490, y: TOP + Math.sin(t * 2) * 4 });
      a += waterTop(t, TOP, { tint: 0 });
      a += pop(big(0, 0, 'ブルルル', 70, UV.voiceDk, { r: -5 }), t, 0.8, 1560, 400);
      // みみの わた
      const puff = `<circle cx="-12" cy="4" r="22" fill="#fff"/><circle cx="12" cy="-6" r="24" fill="#fff"/><circle cx="16" cy="16" r="20" fill="#fff"/><circle cx="-6" cy="-16" r="18" fill="#fff"/><path d="M -22 10 Q -6 22 10 12" fill="none" stroke="#c9d6dc" stroke-width="4" stroke-linecap="round"/>`;
      if (cot > 0) [-1, 1].forEach(d => { a += g(puff, { x: KX + d * 104 * KS, y: KY + 10 * KS + Math.sin(t * 1.4) * 6, s: 1.25 * Math.max(cot, 0.001) }); });
      a += pop(big(0, 0, 'ぶるる…', 40, '#6f8fa6', { sw: 10 }), t, c0 + 4.2, KX + 250, KY - 90);
      a += tag(KX - 112 * KS, KY + 10 * KS, 400, 330, 'わたを つめた みたい', prog(t, c0 + 3.8, 0.3), { col: C.ink, size: 44 });
      a += pop(lab(0, 0, 'おとが ちいさく きこえる', 1, { col: UV.waterDk, size: 46 }), t, c0 + 5.2, 400, 430);
      out += g(a, { o: aO });
    }
    // B：ダイバーは てで はなす（「だいじょうぶ」「あがろう」）
    const bO = prog(t, c1 - 0.4, 0.4);
    if (bO > 0) {
      let b = waterBg(t, 0, { id: 'web' });
      const rise = eio(prog(t, c2 + 2.6, 1.6)) * 50;
      b += g(swimmer('S', t, 'esr', { look: [9, 0], arm: 'ok', eyes: 'smile' }), { x: 420, y: 420 + Math.sin(t * 1.5) * 7, s: 0.9 });
      b += `<g transform="translate(1500 ${(430 + Math.sin(t * 1.4 + 1) * 7 - rise).toFixed(1)}) scale(-0.9 0.9)">${swimmer('B', t, 'ebr2', { look: [9, 0], arm: t > c2 ? 'thumb' : 'down' })}</g>`;
      b += `<rect width="1920" height="1080" fill="${UV.water2}" opacity="0.14"/>`;
      b += bubbles(t, 0, 1e9, 470, 380, -40, { dt: 0.9, dx: 40, seed: 5, rmax: 14 }) + bubbles(t, 0.4, 1e9, 1440, 390, -40, { dt: 1.1, dx: 40, seed: 9, rmax: 14 });
      b += pop(badge('ダイバーは、てで はなす', { fill: UV.waterDk, size: 54, pad: 48 }), t, c1 + 0.2, 960, 170);
      const icon = (inner, str, col) => `<circle r="150" fill="#fff" stroke="${col}" stroke-width="9"/>` + g(inner, { s: 1.25, y: -6 }) + lab(0, 206, str, 1, { col, size: 48 });
      b += pop(icon(handOk(), 'だいじょうぶ', C.accent), t, c1 + 1.6, 800, 470);
      b += pop(icon(handThumb(), 'あがろう', UV.voiceDk), t, c2 + 0.4, 1130, 470);
      const uo = prog(t, c2 + 1.6, 0.3);
      if (uo > 0) { const u = (t * 0.9) % 1; b += g(arrow2(0, 60, 0, -60, UV.voice, 16), { x: 1318, y: 440 - u * 40, o: uo * (1 - u * 0.5) }); }
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const a3 = OPTS[2][1], sz = Math.min(...a3.map(s => fit(s, 1000, 50, 900)));
      let a = pop(card(1240, 180) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, -30, a3[0], { size: sz, w: 900, anchor: 'start' }) + text(-452, 32, a3[1], { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 400);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 400, o: ring, s: Math.max(back(ring), 0.001) });
      // ほかの 2つが ちがう わけ
      const no = (y, n, str, st) => pop(`<rect x="-640" y="-48" width="1280" height="96" rx="48" fill="#fff" stroke="${C.line}" stroke-width="4"/><circle cx="-582" cy="0" r="32" fill="${C.muted}"/>` + text(-582, 3, n, { size: 38, w: 900, fill: '#fff' }) + text(-530, 2, str, { size: fit(str, 1130, 40, 900), w: 900, anchor: 'start', fill: C.muted }), t, st, 960, y);
      a += no(590, '①', 'おとは きえない。みずの なかは、くうきより 4ばい いじょう はやい', 2.6);
      a += no(710, '②', 'みみは きこえにくく なるけれど、ふねの おとは きこえる', 4.2);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おふろで おとなと。くちだけ みずに つけて「あー」', C.ink, c1],
        [okIcon(), 'こえの かわりに、なにが でて くるかな？', C.ink, c2],
        [warnIcon(0.5), 'すぐに かおを あげて、いきを する', C.red, c3],
        [warnIcon(0.5), 'みずは のまない', C.red, c3 + 3.0],
        [warnIcon(0.5), 'プールでも、いきを とめつづけない', C.red, c4],
        [okIcon(), 'くるしく なる まえに、かおを あげる', C.accent, c4 + 4.4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1110, 42, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 86); });
      // 絵
      const PX = 1600, PYc = 500;
      let p = card(520, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 232, s, { size: fit(s, 470, 40, 900), w: 900, fill: col });
      const adult = `<rect x="74" y="-66" width="150" height="160" rx="50" fill="${C.blueUi}"/><circle cx="150" cy="-124" r="62" fill="${UV.skin}"/><path d="M 88 -122 Q 84 -190 150 -190 Q 216 -190 212 -122 Q 196 -160 150 -160 Q 104 -160 88 -122 Z" fill="#3f3a35"/>` + `<g transform="translate(150 -124) scale(0.72)">${chEyes(0, 4, 30, t, 'smile', [0, 0], 2)}${chMouth(0, 38, t, 'smile', 0)}</g>`;
      const tub = inner => `<rect x="-236" y="30" width="472" height="176" rx="30" fill="#fbfaf5" stroke="#b7bec5" stroke-width="6"/><rect x="-216" y="52" width="432" height="136" rx="18" fill="${UV.water}"/>${inner}<rect x="-216" y="52" width="432" height="136" rx="18" fill="${UV.water}" opacity="0.6"/><path d="M -210 54 H 210" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
      // ① ② おふろで、くちだけ みずに つけて「あー」
      const p1 = ph(c1 - 0.2, c3 - 0.1);
      if (p1 > 0) {
        const dip = eio(prog(t, c1 + 3.4, 0.8));
        let q = adult + tub(g(kidHead('S', t, 'lk1', { mouth: dip > 0.5 ? 'o' : 'smile', look: [0, 5] }), { x: -80, y: lerp(-40, 4, dip), s: 0.8 }));
        q += pop(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), t, c2 + 0.4, -208, -20);
        q += g(lab(-60, -200, t > c2 ? 'なにが でるかな？' : 'くちだけ みずに', 1, { col: C.ink, size: 34 }), { o: prog(t, c1 + 3.6, 0.3) });
        q += cap('おとなと いっしょに');
        p += g(q, { o: p1 });
      }
      // ③ ④ すぐ かおを あげて、いきを する
      const p2 = ph(c3 - 0.1, c4 - 0.1);
      if (p2 > 0) {
        const upk = eo(prog(t, c3 + 0.5, 0.6));
        let q = adult + tub(g(kidHead('S', t, 'lk2', { mouth: 'open', eyes: 'smile' }), { x: -80, y: lerp(4, -52, upk), s: 0.8 }));
        q += g(arrow2(0, 40, 0, -50, C.accent, 14), { x: -212, y: -60, o: upk });
        q += g(big(0, 0, 'ぷはー', 50, C.accent, { r: -8 }), { x: -70, y: -190, o: prog(t, c3 + 1.0, 0.3) });
        const no = prog(t, c3 + 3.2, 0.3);
        q += g(lab(0, 0, 'みずは のまない', 1, { col: C.red, size: 34 }), { x: 0, y: 150, o: no });
        q += cap('すぐ かおを あげる', C.accent);
        p += g(q, { o: p2 });
      }
      // ⑤ ⑥ プールでも、いきを とめつづけない。くるしく なる まえに かおを あげる
      const p3 = prog(t, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const upk = eio(prog(t, c4 + 4.4, 1.0)), hy = lerp(40, -136, upk);
        let q = `<clipPath id="lkp"><rect x="-236" y="-240" width="472" height="440" rx="24"/></clipPath><g clip-path="url(#lkp)"><rect x="-236" y="-240" width="472" height="440" fill="${UV.wall}"/><rect x="-236" y="-110" width="472" height="320" fill="${UV.water}"/>` +
          g(swimmer('B', t, 'lk3', { mouth: upk > 0.6 ? 'open' : 'flat', eyes: upk > 0.6 ? 'smile' : 'closed', arm: 'down', kick: 0.5 }), { x: 0, y: hy, s: 0.62 }) +
          `<rect x="-236" y="-110" width="472" height="320" fill="${UV.water2}" opacity="0.22"/><path d="M -236 -110 Q -177 -120 -118 -110 T 0 -110 T 118 -110 T 236 -110" fill="none" stroke="#fff" stroke-width="8"/></g>`;
        q += g(cross(0, 0, 0.6), { x: 130, y: 20, o: win(t, c4 + 1.6, c4 + 4.2, 0.25) });
        q += g(arrow2(0, 50, 0, -50, C.accent, 14), { x: -150, y: -40, o: prog(t, c4 + 4.4, 0.3) });
        q += cap(upk > 0.5 ? 'くるしく なる まえに かおを あげる' : 'いきを とめつづけない', upk > 0.5 ? C.accent : C.red);
        p += g(q, { o: p3 });
      }
      b += pop(p, t, c1 + 0.3, PX, PYc);
      out += g(b, { o: bO });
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
    const es = 'くわしくは サイトの「みずの なかでは、どうして おはなし できないの？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, es, { size: fit(es, 1400, 34), w: 700, fill: '#d9e6dc' }), { x: 1070, y: 800, o: prog(t, 2.0, 0.5) });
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
