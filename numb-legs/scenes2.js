// みのまわり図鑑 動画「せいざを していると、どうして あしが しびれるの？」（しびれ）
// 出どころ：everyday-trivia trivia/seiza-numb-legs.md（絵の見本：assets/figures-numb.js、メモ：ideas/notes/numb-legs.md）
// 色の約束：ち＝あか（ほそく なると てんせん）、しんけい＝きいろ、さんそ＝きいろの まる、ジンジン＝むらさきの ぎざぎざ

// ---------- しびれの道具 ----------
const NB = {
  skin: '#f6d6bd', skinSh: '#ecc0a2', skinLn: '#d9a888', shirt: '#e0715f', shorts: '#35657f', hair: '#3a2a22', cheek: '#f2a99a',
  blood: '#e0483a', bloodDk: '#a82a20', bloodLt: '#ffd9d3', bloodFaint: '#eda79d',
  nerve: '#f4c430', nerveDk: '#a87f0c', nerveOff: '#c9c2ae', sheath: '#ffe9a8', oxy: '#ffe36a',
  zap: '#8f6fd6', zapDk: '#5b3fa8', zapLt: '#ece4ff',
  wall: '#fbf1dc', tatami: '#dfe6b8', tatamiLn: '#bcc78f', heri: '#5f7f5a', zabu: '#8b7fc4', zabuDk: '#6a5fa6', floor: '#e9dcb8', floorLn: '#cbb98c',
  inside: '#fdeee2', press: '#8f9aa0', pressDk: '#667077',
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
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// とけい（まん中が 0,0）。a: ながい はりの 角度（度）
const clockIcon = (r = 26, a = 60) => `<circle r="${r}" fill="#fff" stroke="${C.blueUi}" stroke-width="${r * 0.18}"/><line x1="0" y1="0" x2="0" y2="${-r * 0.46}" stroke="${C.ink}" stroke-width="${r * 0.14}" stroke-linecap="round"/>` +
  `<line x1="0" y1="0" x2="${Math.sin(a * Math.PI / 180) * r * 0.68}" y2="${-Math.cos(a * Math.PI / 180) * r * 0.68}" stroke="${C.red}" stroke-width="${r * 0.1}" stroke-linecap="round"/><circle r="${r * 0.1}" fill="${C.ink}"/>`;
// ジンジン（むらさきの ぎざぎざ）
const zig = (x, y, s, r, col = NB.zap, o = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})" d="M -30 0 l 10 -14 l 10 14 l 10 -14 l 10 14 l 10 -14 l 10 14" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(o)}"/>`;
// (x, y) の まわりに ぎざぎざを ならべる。a0〜a1: ならべる 向き（度。0=右、-90=上）
function zaps(x, y, t, { k = 1, o = 1, R = 80, n = 5, a0 = -170, a1 = -10, ry = 1 } = {}) {
  if (o <= 0.01) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0.5)) * Math.PI / 180, rr = R * (1 + (i % 2) * 0.3) + Math.sin(t * 9 + i * 2) * 6;
    const fl = 0.55 + 0.45 * Math.sin(t * 13 + i * 2.4);
    s += zig(x + Math.cos(a) * rr, y + Math.sin(a) * rr * ry, 0.3 + 0.55 * k, a * 180 / Math.PI + 90 + Math.sin(t * 11 + i) * 8, NB.zap, o * fl);
  }
  return s;
}
// 文字の ふきだし風（ギザギザの ふち）
function burst(x, y, str, t, st, { col = NB.zapDk, size = 60, end = 1e9, shake = 0 } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="#fff" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
// おれ線の道具
const polyD = P => 'M ' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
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
const floorLine = (fy, x0 = 0, x1 = 1920) => `<rect x="${x0}" y="${fy}" width="${x1 - x0}" height="16" rx="4" fill="${NB.floor}"/><path d="M ${x0} ${fy} L ${x1} ${fy}" stroke="${NB.floorLn}" stroke-width="4" stroke-linecap="round"/>`;
// たたみの へや
function roomBg(fy) {
  let s = `<rect width="1920" height="1080" fill="${NB.wall}"/>`;
  // しょうじ
  s += `<rect x="1400" y="150" width="400" height="${fy - 150}" fill="#fffdf6" stroke="#9a7438" stroke-width="14"/>`;
  for (let i = 1; i < 3; i++) s += `<line x1="${1400 + i * 400 / 3}" y1="150" x2="${1400 + i * 400 / 3}" y2="${fy}" stroke="#9a7438" stroke-width="6"/>`;
  for (let j = 1; j < 5; j++) s += `<line x1="1400" y1="${150 + j * (fy - 150) / 5}" x2="1800" y2="${150 + j * (fy - 150) / 5}" stroke="#9a7438" stroke-width="6"/>`;
  s += `<rect x="0" y="${fy - 22}" width="1920" height="22" fill="#c9a876"/>`;
  s += `<rect x="0" y="${fy}" width="1920" height="${1080 - fy}" fill="${NB.tatami}"/>`;
  for (let y = fy + 16; y < 1080; y += 22) s += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="${NB.tatamiLn}" stroke-width="2" opacity="0.6"/>`;
  s += `<path d="M 1180 ${fy} L 1040 1080 L 1090 1080 L 1214 ${fy} Z" fill="${NB.heri}"/><path d="M 300 ${fy} L 40 1080 L 96 1080 L 336 ${fy} Z" fill="${NB.heri}"/>`;
  return s;
}

// ---------- 横むきの おとうと（右むき）。足もとの ゆかが y=0、おしりの x が 0 ----------
// 角度は 度（0=右、90=下、180=左、-90=上）。th=ふともも、sh=すね、ft=あし、torso=どう、aU/aL=うで
const D2R = Math.PI / 180;
const POSES = {
  seiza: { th: 30, sh: 180, ft: 180, torso: -87, aU: 62, aL: 72 },
  touch: { th: 30, sh: 180, ft: 180, torso: -88, aU: 112, aL: 118 },   // じぶんの あしを さわる
  long: { th: 5, sh: 7, ft: -78, torso: -99, aU: 110, aL: 96 },        // すわって あしを のばす
};
function kidJoints(p) {
  const v = (a, l) => [Math.cos(a * D2R) * l, Math.sin(a * D2R) * l], ad = (a, b) => [a[0] + b[0], a[1] + b[1]];
  let H = [0, 0], K = ad(H, v(p.th, 112)), A = ad(K, v(p.sh, 112)), T = ad(A, v(p.ft, 54));
  const low = Math.max(H[1] + 42, K[1] + 25, A[1] + 22, T[1] + 16), dn = q => [q[0], q[1] - low];
  H = dn(H); K = dn(K); A = dn(A); T = dn(T);
  const td = v(p.torso, 1), at = d => [H[0] + td[0] * d, H[1] + td[1] * d];
  const S = ad(at(96), [8, 0]), E = ad(S, v(p.aU, 58)), HN = ad(E, v(p.aL, 58));
  return { H, K, A, T, S, E, HN, T0: at(34), T1: at(80), NK: at(116), HD: at(184) };
}
// 画面の 上での 関節の 位置
function jointsAt(p, x, y, s) { const J = kidJoints(p), o = {}; for (const k in J) o[k] = [x + J[k][0] * s, y + J[k][1] * s]; return o; }
function broHead(t, { eyes = 'open', mouth = 'smile', look = [0, 0] } = {}) {
  return `<circle cx="0" cy="0" r="88" fill="${NB.skin}"/>
    <path d="M -92 10 Q -100 -62 -50 -92 Q 0 -114 52 -92 Q 100 -66 92 10 Q 88 -16 76 -30 Q 54 -10 28 -38 Q 2 -16 -24 -42 Q -48 -24 -70 -34 Q -86 -20 -92 10 Z" fill="${NB.hair}"/>
    <path d="M -6 -106 Q -2 -128 26 -126 Q 14 -118 16 -104 Z" fill="${NB.hair}"/>
    <path d="M -54 -78 Q -30 -94 -6 -92" fill="none" stroke="#5a4136" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-88" cy="8" r="16" fill="${NB.skin}"/><circle cx="88" cy="8" r="16" fill="${NB.skin}"/>
    <circle cx="-52" cy="30" r="14" fill="${NB.cheek}" opacity="0.75"/><circle cx="52" cy="30" r="14" fill="${NB.cheek}" opacity="0.75"/>
    ${chEyes(0, 6, 32, t, eyes, look, 4.2)}${chMouth(0, 40, t, mouth, 0)}`;
}
// inner(J): 足の 上（どうの 下）に かさねる絵。over(J): いちばん 上に かさねる絵
function sideKid(t, p, { inner = null, over = null, eyes = 'open', mouth = 'smile', look = [6, 1] } = {}) {
  const J = kidJoints(p), f = n => n.toFixed(1);
  const L = (a, b, w, col) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const M = [lerp(J.H[0], J.K[0], 0.5), lerp(J.H[1], J.K[1], 0.5)], SL2 = [lerp(J.S[0], J.E[0], 0.5), lerp(J.S[1], J.E[1], 0.5)];
  let s = L(J.A, J.T, 32, NB.skin) + L(J.K, J.A, 44, NB.skin) + L(J.H, J.K, 50, NB.skin);
  s += L(J.H, M, 58, NB.shorts) + `<circle cx="${f(J.H[0])}" cy="${f(J.H[1])}" r="40" fill="${NB.shorts}"/>`;
  if (inner) s += inner(J);
  s += L(J.T0, J.T1, 86, NB.shirt);
  s += `<g transform="translate(${f(J.HD[0])} ${f(J.HD[1] + Math.sin(t * 2.4) * 1.5)}) scale(0.9)">${broHead(t, { eyes, mouth, look })}</g>`;
  s += L(J.S, J.E, 24, NB.skin) + L(J.E, J.HN, 22, NB.skin) + L(J.S, SL2, 30, NB.shirt) + `<circle cx="${f(J.HN[0])}" cy="${f(J.HN[1])}" r="14" fill="${NB.skin}"/>`;
  if (over) s += over(J);
  return s;
}
const putKid = (svg, x, y, s, o = 1, sy = 1) => o <= 0.001 ? '' : `<g transform="translate(${x} ${y}) scale(${s} ${s * sy})" opacity="${clamp(o)}">${svg}</g>`;
// 足の 中の 血の くだ（おしり→ひざ→足くび→足の先）。flow: ひざから 先の ながれ（1 たっぷり 〜 0.15 ちょろちょろ）。rush: どっと もどる
function vessel(J, t, { flow = 1, w = 9, o = 1, rush = 0, off = [0, -6] } = {}) {
  if (o <= 0.01) return '';
  const sh = q => [q[0] + off[0], q[1] + off[1]], T2 = [lerp(J.A[0], J.T[0], 0.72), lerp(J.A[1], J.T[1], 0.72)];
  const up = [J.H, J.K].map(sh), lo = [J.K, J.A, T2].map(sh);
  const w2 = lerp(w * 0.42, w, flow) * (1 + 0.3 * rush * Math.abs(Math.sin(t * 9)));
  let s = `<path d="${polyD(up)}" fill="none" stroke="${NB.blood}" stroke-width="${w}" stroke-linecap="round"/>`;
  s += `<path d="${polyD(lo)}" fill="none" stroke="${mix(NB.bloodFaint, NB.blood, clamp(flow * 1.15))}" stroke-width="${w2.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" ${flow < 0.55 ? `stroke-dasharray="${w * 0.9} ${w * 1.5}"` : ''}/>`;
  const dots = (P, n, sp, r, op) => { const Ln = polyLen(P); let d = ''; for (let i = 0; i < n; i++) { const u = (t * sp + i / n) % 1, [x, y] = polyAt(P, u * Ln); d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${NB.bloodLt}" opacity="${(op * Math.sin(Math.PI * u)).toFixed(2)}"/>`; } return d; };
  s += dots(up, 2, 0.5 + rush * 0.5, w * 0.36, 0.95);
  s += dots(lo, Math.round(lerp(1, 4, flow) + rush * 4), lerp(0.06, 0.34, flow) + rush * 0.5, w * 0.36 * lerp(0.7, 1, flow), 0.95);
  return `<g opacity="${clamp(o)}">${s}</g>`;
}
// 足の 神経（足の先→ひざ→おしり→あたま）。awake: ひざから 先が はたらいて いるか（1〜0）。pulse: 合図の かず、sp: はやさ
function nerveLine(J, t, { awake = 1, o = 1, w = 7, pulse = 2, sp = 0.3, toHead = true, off = [0, 9], t0 = 0 } = {}) {
  if (o <= 0.01) return '';
  const sh = q => [q[0] + off[0], q[1] + off[1]], T2 = [lerp(J.A[0], J.T[0], 0.72), lerp(J.A[1], J.T[1], 0.72)];
  const lo = [T2, J.A, J.K].map(sh), up = [sh(J.K), sh(J.H)].concat(toHead ? [[J.H[0] - 4, J.H[1] - 24], J.NK] : []);
  const st = `fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  let s = `<path d="${polyD(lo.concat(up.slice(1)))}" ${st} stroke="#fff" stroke-width="${w + 4}" opacity="0.55"/>`;
  s += `<path d="${polyD(up)}" ${st} stroke="${NB.nerve}" stroke-width="${w}"/>`;
  s += `<path d="${polyD(lo)}" ${st} stroke="${mix(NB.nerveOff, NB.nerve, awake)}" stroke-width="${w}" ${awake < 0.4 ? `stroke-dasharray="${w * 1.4} ${w * 1.6}"` : ''}/>`;
  const all = lo.concat(up.slice(1)), Ln = polyLen(all);
  for (let i = 0; i < pulse; i++) {
    const u = ((t - t0) * sp + i / pulse) % 1; if (t < t0 || awake < 0.3) break;
    const [x, y] = polyAt(all, u * Ln), a = Math.min(1, u * 8, (1 - u) * 6) * awake;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${w * 1.5}" fill="${NB.oxy}" opacity="${(0.5 * a).toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${w * 0.9}" fill="#fff" stroke="${NB.nerveDk}" stroke-width="1.5" opacity="${a.toFixed(2)}"/>`;
  }
  return `<g opacity="${clamp(o)}">${s}</g>`;
}
// 「Zz」
const zzz = (x, y, t, o = 1, col = C.blueUi, s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.45 + i / 3) % 1; return `<text x="${x + u * 60 * s + Math.sin(u * 6 + i) * 8}" y="${y - u * 90 * s}" font-size="${(34 + u * 34) * s}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');
// ざぶとん（まん中が x、ゆかが fy）
const zabuton = (x, fy, w = 480) => `<rect x="${x - w / 2}" y="${fy - 26}" width="${w}" height="36" rx="18" fill="${NB.zabu}"/><path d="M ${x - w / 2 + 24} ${fy - 8} L ${x + w / 2 - 24} ${fy - 8}" stroke="${NB.zabuDk}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;

// 予想の 3つ（正解は 1番）
const OPTS = [['①', 'あしの さきへ いく ちが、ちょろちょろに なるから'], ['②', 'あしの ほねが、おされて ちぢむから'], ['③', 'あしが ねむって、いびきを かくから']];

// 1. つかみ：ながく せいざを すると 足の先が ジーン → 立とうとすると ジンジン・ピリピリ
SCENES.push({
  id: 'hook',
  draw(t) {
    const FY = 770, KX = 820, S = 1.7, SY = FY - 24;
    let out = roomBg(FY) + topBadge();
    const up = prog(t, cue(2) - 0.3, 0.4), numb = prog(t, cue(0) + 2.6, 0.6);
    out += zabuton(KX + 20, FY);
    if (up < 1) {
      const J = jointsAt(POSES.seiza, KX, SY, S);
      out += putKid(sideKid(NOW.t, POSES.seiza, { eyes: numb > 0.3 ? 'wide' : 'open', mouth: lineOf('B') ? 'open' : numb > 0.3 ? 'o' : 'smile', look: numb > 0.3 ? [-4, 5] : [6, 1] }), KX, SY, S, 1 - up);
      out += zaps((J.A[0] + J.T[0]) / 2 - 10, J.A[1] + 10, t, { o: numb * (1 - up), R: 96, n: 4, a0: -200, a1: -100 });
      out += burst(J.T[0] - 190, J.T[1] - 170, 'ジーン', t, cue(0) + 2.9, { size: 64, end: cue(2) - 0.2, shake: 2 });
    }
    out += talkBubble('B', KX + 470, 190, KX + 150, 290);
    if (up > 0) {
      const wob = Math.sin(t * 4.6) * 6 * prog(t, cue(2) + 0.4, 0.4);
      out += `<g transform="rotate(${wob.toFixed(2)} ${KX} ${FY})">` + kidShow('B', t, KX, FY - 6, { s: 1.5, start: cue(2) - 0.3, n: 1, enter: 'stretch', pose: 'shrug', eyes: 'wide', mouth: 'o', look: [0, 6], bubble: false }) + `</g>`;
      const zO = prog(t, cue(2) + 0.6, 0.4);
      out += zaps(KX, FY - 40, t, { o: zO, R: 150, n: 6, a0: -200, a1: 20, ry: 0.7, k: 1.4 });
      out += burst(KX - 400, FY - 250, 'ジンジン', t, cue(2) + 2.4, { size: 66, shake: 3 });
      out += burst(KX + 420, FY - 170, 'ピリピリ', t, cue(2) + 3.6, { size: 62, shake: 3 });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">せいざを していると、</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして あしが <tspan fill="${NB.zapDk}">しびれる</tspan>の？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const J = jointsAt(POSES.seiza, 0, 0, 0.72);
      const ic = floorLine(0, -230, 230) + putKid(sideKid(NOW.t, POSES.seiza, { eyes: 'wide', mouth: 'o', look: [-4, 5] }), 20, 0, 0.72) + zaps(20 + (J.A[0] + J.T[0]) / 2 - 6, J.A[1], t, { R: 50, n: 3, a0: -200, a1: -110, k: 0.6 });
      out += pop(ic, t, t0 + 1.8, 960, 900);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'せいざで、どうして あしが しびれるの？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const J = jointsAt(POSES.seiza, 0, 0, 0.62);
    out += pop(floorLine(0, -160, 150) + putKid(sideKid(NOW.t, POSES.seiza, { eyes: 'wide', mouth: 'o', look: [-4, 5] }), 20, 0, 0.62) + zaps(20 + (J.A[0] + J.T[0]) / 2 - 6, J.A[1], t, { R: 44, n: 3, a0: -200, a1: -110, k: 0.5 }) +
      text(170, -210, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 400);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 620, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. せいざでは すねと 足の こうに 体の 重さが のる → 足の先へ 行く 血の ながれが ほそく なる
SCENES.push({
  id: 'weight',
  draw(t) {
    const FY = 720;
    let out = paperBg() + topBadge() + floorLine(FY);
    const B = prog(t, cue(1) - 0.5, 0.5);
    // A：体の 重さが ずっしり
    if (B < 1) {
      const KX = 960, S = 1.65, press = prog(t, cue(0) + 3.6, 0.5), sq = 1 - 0.03 * press * (0.5 + 0.5 * Math.sin(t * 5));
      const J = jointsAt(POSES.seiza, KX, FY, S);
      let a = putKid(sideKid(NOW.t, POSES.seiza, { look: [6, 3] }), KX, FY, S, 1, sq);
      const ak = eo(prog(t, cue(0) + 3.2, 0.6)), ay = lerp(-40, 0, ak) + Math.sin(t * 5) * 6 * press;
      a += g(arrow2(J.H[0] - 250, 330 + ay, J.A[0] - 60, J.A[1] - 60 + ay, NB.pressDk, 34), { o: prog(t, cue(0) + 3.2, 0.3) });
      a += lab(J.H[0] - 420, 300, 'からだの おもさ', prog(t, cue(0) + 3.4, 0.4), { col: NB.pressDk, size: 46 });
      a += burst(J.H[0] - 470, 470, 'ずっしり', t, cue(0) + 4.2, { col: NB.pressDk, size: 58 });
      a += tag((J.K[0] + J.A[0]) / 2 + 30, J.A[1] + 6, J.K[0] + 190, FY + 80, 'すね', prog(t, cue(0) + 1.3, 0.4));
      a += tag((J.A[0] + J.T[0]) / 2, J.A[1] + 12, J.T[0] - 150, FY + 80, 'あしの こう', prog(t, cue(0) + 2.0, 0.4));
      out += g(a, { o: 1 - B });
    }
    // B：足を のばす（たっぷり）と せいざ（ちょろちょろ）
    if (B > 0) {
      const S = 1.65, mv = eio(prog(t, cue(2) - 0.7, 0.7)), LX = lerp(760, 330, mv), RX = 1400;
      const thin = eo(prog(t, cue(2) + 1.6, 1.4)), flow = lerp(1, 0.15, thin), rO = prog(t, cue(2) - 0.3, 0.5);
      let b = putKid(sideKid(NOW.t, POSES.long, { inner: J => vessel(J, t, { flow: 1 }) }), LX, FY, S);
      const JL = jointsAt(POSES.long, LX, FY, S);
      b += lab(LX + 150, FY + 80, 'あしを のばす', prog(t, cue(1) + 0.2, 0.4));
      b += tag((JL.K[0] + JL.A[0]) / 2, JL.K[1] - 10, JL.A[0] + 20, JL.K[1] - 190, 'ちが たっぷり', prog(t, cue(1) + 2.6, 0.4), { col: NB.bloodDk, size: 44 });
      if (rO > 0) {
        const JR = jointsAt(POSES.seiza, RX, FY, S);
        let r = putKid(sideKid(NOW.t, POSES.seiza, { inner: J => vessel(J, t, { flow }), look: [-3, 5], mouth: thin > 0.6 ? 'flat' : 'smile' }), RX, FY, S);
        r += lab(RX + 30, FY + 80, 'せいざ', 1);
        r += tag((JR.A[0] + JR.T[0]) / 2 + 10, JR.A[1] - 4, JR.T[0] - 190, JR.A[1] - 150, 'ちょろちょろ', prog(t, cue(2) + 2.6, 0.4), { col: NB.bloodDk, size: 44 });
        b += g(r, { o: rO });
        b += g(`<line x1="960" y1="200" x2="960" y2="${FY - 30}" stroke="${C.line}" stroke-width="6" stroke-dasharray="14 14" stroke-linecap="round"/>`, { o: rO });
      }
      out += g(b, { o: B });
    }
    return out;
  },
});

// 4. 足の 神経は さわった かんじを 頭へ つたえる 糸。血の 中の さんそを もらって はたらく。血が たりないと うまく 合図を おくれない
SCENES.push({
  id: 'nerve',
  draw(t) {
    const FY = 720, KX = lerp(900, 520, eio(prog(t, cue(1) - 0.9, 0.7))), S = 1.65;
    let out = paperBg() + topBadge() + floorLine(FY);
    const press = eo(prog(t, cue(2) + 0.4, 1.2));           // 血が たりなく なる
    const nO = prog(t, cue(0) + 0.5, 0.5), J = jointsAt(POSES.seiza, KX, FY, S);
    const touchT = cue(0) + 2.6;
    out += putKid(sideKid(NOW.t, POSES.seiza, {
      inner: Jk => vessel(Jk, t, { flow: lerp(1, 0.15, press), o: prog(t, cue(1) - 0.2, 0.5) }),
      over: Jk => nerveLine(Jk, t, { o: nO, awake: 1 - 0.85 * press, pulse: 3, sp: 0.42, t0: touchT }),
      look: [4, 0], mouth: press > 0.6 ? 'flat' : 'smile',
    }), KX, FY, S);
    // さわる 手
    const hO = win(t, cue(0) + 2.0, cue(1) - 0.4, 0.3);
    if (hO > 0) {
      const jab = Math.max(0, Math.sin((t - touchT) * 5)) * 14 * (t > touchT ? 1 : 0), hx = J.T[0] - 36 + jab - (1 - eo(prog(t, cue(0) + 2.0, 0.6))) * 160, hy = J.T[1] - 6;
      out += g(`<rect x="-520" y="-22" width="420" height="50" rx="25" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="4"/><rect x="-520" y="-30" width="250" height="66" rx="30" fill="#fffaf0" stroke="#d8cdb6" stroke-width="4"/><circle cx="-96" cy="4" r="38" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="4"/><rect x="-84" y="-14" width="86" height="28" rx="14" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="4"/><rect x="-104" y="-11" width="44" height="22" fill="${NB.skin}"/><rect x="-140" y="-19" width="40" height="44" fill="${NB.skin}"/>`, { x: hx, y: hy, o: hO });
      const rk = ((t - touchT) * 1.2) % 1;
      if (t > touchT) out += `<circle cx="${J.T[0] - 30}" cy="${hy}" r="${12 + rk * 34}" fill="none" stroke="${NB.nerveDk}" stroke-width="5" opacity="${(1 - rk) * hO}"/>`;
    }
    out += tag(J.H[0] - 8, J.H[1] - 150, J.H[0] - 250, 400, 'しんけい', nO, { col: NB.nerveDk, size: 46 });
    out += lab(KX + 340, 210, 'あたまへ', win(t, touchT + 1.0, cue(1) - 1.0, 0.4), { col: NB.nerveDk, size: 44 });
    out += g(arrow2(KX + 340, 470, KX + 340, 270, NB.nerveDk, 14), { o: win(t, touchT + 1.0, cue(1) - 1.0, 0.4) });
    // ルーペ：血の くだ と 神経
    const zO = prog(t, cue(1) - 0.3, 0.5);
    if (zO > 0) {
      const LX = 1340, LY = 420, R = 280;
      let z = `<clipPath id="nlens"><circle cx="0" cy="0" r="${R}"/></clipPath><circle r="${R}" fill="${NB.inside}"/>`;
      let c = '';
      const vh = lerp(64, 18, press), vy = -84;
      // 血の くだ
      c += `<rect x="${-R}" y="${vy - vh / 2}" width="${R * 2}" height="${vh}" fill="${mix(NB.blood, NB.bloodFaint, press * 0.7)}"/>`;
      if (press > 0.5) for (let x = -R; x < R; x += 60) c += `<rect x="${x + 36}" y="${vy - vh / 2 - 2}" width="20" height="${vh + 4}" fill="${NB.inside}" opacity="${(press - 0.5) * 2}"/>`;
      for (let i = 0; i < 7; i++) { const u = (t * lerp(0.22, 0.05, press) + i / 7) % 1; c += `<ellipse cx="${-R + u * R * 2}" cy="${vy + Math.sin(i * 2.3) * vh * 0.2}" rx="${lerp(15, 8, press)}" ry="${lerp(11, 6, press)}" fill="${NB.bloodLt}" opacity="${0.9 - 0.4 * press}"/>`; }
      // 神経
      const ny = 96, ncol = mix(NB.nerve, NB.nerveOff, press * 0.9);
      c += `<rect x="${-R}" y="${ny - 40}" width="${R * 2}" height="80" fill="${ncol}"/><rect x="${-R}" y="${ny - 40}" width="${R * 2}" height="10" fill="${mix(NB.nerveDk, '#8d8777', press)}" opacity="0.6"/><rect x="${-R}" y="${ny + 30}" width="${R * 2}" height="10" fill="${mix(NB.nerveDk, '#8d8777', press)}" opacity="0.6"/>`;
      // さんそ（きいろの まる）：血の くだ → 神経
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.32 + i / 6) % 1, x = lerp(-190, 150, i / 5) + u * 40, y = lerp(vy + 6, ny - 44, eio(u)), a = Math.sin(Math.PI * u) * (1 - press) * prog(t, cue(1) + 2.0, 0.6);
        if (a > 0.01) c += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="${NB.oxy}" stroke="${NB.nerveDk}" stroke-width="4" opacity="${a.toFixed(2)}"/>`;
      }
      // 合図（神経の 中を 右へ）
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.55 + i / 3) % 1, a = Math.sin(Math.PI * u) * (1 - press) * prog(t, cue(1) + 3.4, 0.6);
        if (a > 0.01) c += `<ellipse cx="${-R + u * R * 2}" cy="${ny}" rx="34" ry="20" fill="#fff" opacity="${(0.9 * a).toFixed(2)}"/>`;
      }
      // おもさ
      if (press > 0) { const bh = R + vy + 1, by = lerp(-R - 230, -R - 10, press); c += `<rect x="-170" y="${by}" width="340" height="${bh}" rx="20" fill="${NB.press}" stroke="${NB.pressDk}" stroke-width="6"/>` + ctext(0, by + bh - 52, 'おもさ', { size: 44, w: 900, fill: '#fff' }); }
      z += `<g clip-path="url(#nlens)">${c}</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/>`;
      z += `<rect x="150" y="234" width="40" height="120" rx="20" fill="${C.ochre}" transform="rotate(-38 170 234)"/>`;
      out += `<line x1="${(J.K[0] + J.A[0]) / 2}" y1="${J.A[1] - 4}" x2="${LX - R * 0.86}" y2="${LY + R * 0.5}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 12" opacity="${zO}"/>`;
      out += g(z, { x: LX, y: LY, o: zO, s: lerp(0.9, 1, eo(zO)) });
      out += tag(LX - 190, LY - 84, LX - 390, LY - 210, 'ちの くだ', zO * prog(t, cue(1) + 0.5, 0.4), { col: NB.bloodDk, size: 40 });
      out += lab(LX - 150, LY + 190, 'しんけい', zO * prog(t, cue(1) + 0.9, 0.4), { col: NB.nerveDk, size: 38 });
      out += tag(LX + 96, LY + 6, LX + 330, LY - 120, 'さんそ', win(t, cue(1) + 2.4, cue(2) + 0.6, 0.4), { col: NB.nerveDk, size: 40 });
      const cy = 792;
      const n1 = win(t, cue(1) + 3.6, cue(2) + 0.5, 0.4), n2 = prog(t, cue(2) + 2.0, 0.4);
      out += g(chipsRow([['さんそを もらう', NB.nerveDk], ['あいずを おくる', C.accent]], 99, LX, cy, { size: 38, gap: 26 }), { o: n1 });
      out += g(chipsRow([['さんそが とどかない', NB.bloodDk], ['あいずを うまく おくれない', NB.pressDk]], 99, LX - 40, cy, { size: 36, gap: 22 }), { o: n2 });
    }
    return out;
  },
});

// 5. 太くて はやい 神経（さわった かんじ）から 先に おやすみ → さわっても よく わからない・自分の 足じゃ ないみたい
SCENES.push({
  id: 'fibers',
  draw(t) {
    let out = paperBg() + topBadge();
    const B = prog(t, cue(2) - 0.5, 0.5);
    // A：太い 神経と 細い 神経
    if (B < 1) {
      const X0 = 300, X1 = 1620, Y1 = 400, Y2 = 640, sleep = eo(prog(t, cue(1) + 4.6, 1.0));
      let a = '';
      a += lab(160, (Y1 + Y2) / 2, 'あし', prog(t, 0.4, 0.4), { size: 44 }) + lab(1770, (Y1 + Y2) / 2, 'あたま', prog(t, 0.4, 0.4), { size: 44 });
      // 太い 神経（さや つき）
      const k1 = prog(t, cue(0) + 0.6, 0.6);
      if (k1 > 0) {
        let f = `<line x1="${X0}" y1="${Y1}" x2="${lerp(X0, X1, eo(k1))}" y2="${Y1}" stroke="${mix(NB.nerve, NB.nerveOff, sleep)}" stroke-width="22" stroke-linecap="round"/>`;
        for (let x = X0 + 24; x + 150 < lerp(X0, X1, eo(k1)); x += 184) f += `<rect x="${x}" y="${Y1 - 30}" width="150" height="60" rx="30" fill="${mix(NB.sheath, '#ebe6d8', sleep)}" stroke="${mix(NB.nerveDk, '#8d8777', sleep)}" stroke-width="5"/>`;
        for (let i = 0; i < 3; i++) { const u = (t * 0.62 + i / 3) % 1, al = Math.sin(Math.PI * u) * (1 - sleep) * prog(t, cue(0) + 1.4, 0.4); if (al > 0.01) f += `<circle cx="${lerp(X0, X1, u)}" cy="${Y1}" r="26" fill="${NB.oxy}" opacity="${(0.55 * al).toFixed(2)}"/><circle cx="${lerp(X0, X1, u)}" cy="${Y1}" r="15" fill="#fff" stroke="${NB.nerveDk}" stroke-width="4" opacity="${al.toFixed(2)}"/>`; }
        f += g(arrow2(X1 + 16, Y1, X1 + 70, Y1, mix(NB.nerveDk, '#8d8777', sleep), 12), { o: k1 });
        a += f + g(text(X0, Y1 - 92, 'ふとくて はやい しんけい', { size: 50, w: 900, anchor: 'start', fill: NB.nerveDk }), { o: k1 });
        a += g(chipsRow([['さわった かんじ', C.accent], ['あしの いち', C.accent]], 99, 1300, Y1 - 92, { size: 34, gap: 18 }), { o: prog(t, cue(0) + 1.8, 0.4) });
      }
      // 細い 神経
      const k2 = prog(t, cue(0) + 3.0, 0.6);
      if (k2 > 0) {
        let f = `<line x1="${X0}" y1="${Y2}" x2="${lerp(X0, X1, eo(k2))}" y2="${Y2}" stroke="${NB.nerve}" stroke-width="9" stroke-linecap="round"/>`;
        for (let i = 0; i < 3; i++) { const u = (t * 0.2 + i / 3) % 1, al = Math.sin(Math.PI * u) * prog(t, cue(0) + 3.6, 0.4); if (al > 0.01) f += `<circle cx="${lerp(X0, X1, u)}" cy="${Y2}" r="11" fill="#fff" stroke="${NB.nerveDk}" stroke-width="4" opacity="${al.toFixed(2)}"/>`; }
        f += g(arrow2(X1 + 16, Y2, X1 + 70, Y2, NB.nerveDk, 12), { o: k2 });
        a += f + g(text(X0, Y2 - 62, 'ほそい しんけい', { size: 50, w: 900, anchor: 'start', fill: NB.nerveDk }), { o: k2 });
        a += g(chipsRow([['いたい かんじ など', C.redUi]], 99, 900, Y2 - 62, { size: 34 }), { o: prog(t, cue(0) + 4.0, 0.4) });
      }
      // 血が たりないと → 太い ほうが 先に おやすみ
      a += pop(badge('ちが たりないと…', { fill: NB.bloodDk, size: 44 }), t, cue(1) + 0.3, 960, 200);
      a += zzz(1680, Y1 - 50, t, sleep, C.blueUi, 1.3);
      a += pop(badge('さきに おやすみ', { fill: C.blueUi, size: 44 }), t, cue(1) + 5.2, 1180, Y1 + 84);
      a += pop(badge('まだ とどく', { fill: C.accent, size: 40 }), t, cue(1) + 6.6, 1180, Y2 + 74);
      out += g(a, { o: 1 - B });
    }
    // B：さわっても よく わからない
    if (B > 0) {
      const FY = 730, KX = 1420, S = 1.65, own = prog(t, cue(4) - 0.2, 0.5);
      let b = floorLine(FY);
      const poke = Math.sin(t * 6) * 5, pp = { ...POSES.touch, aL: POSES.touch.aL + poke };
      const J = jointsAt(pp, KX, FY, S);
      b += putKid(sideKid(NOW.t, pp, {
        inner: Jk => vessel(Jk, t, { flow: 0.15 }) + nerveLine(Jk, t, { awake: 0.1, toHead: false, pulse: 0 }),
        eyes: 'wide', mouth: 'o', look: [-7, 6],
      }), KX, FY, S);
      const rk = (t * 1.3) % 1;
      b += `<circle cx="${J.HN[0] - 4}" cy="${J.HN[1] + 16}" r="${16 + rk * 36}" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="8 8" opacity="${1 - rk}"/>`;
      b += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(2) + 1.6, J.HD[0] + 230, J.HD[1] - 90);
      b += zzz(J.T[0] - 90, J.T[1] - 40, t, 0.9, C.blueUi, 0.8);
      b += lab(KX - 20, FY + 76, 'さわっても よく わからない', win(t, cue(2) + 2.0, cue(4) - 0.2, 0.4), { size: 44 });
      // 自分の 足じゃ ないみたい
      if (own > 0) {
        const cx = (J.K[0] + J.T[0]) / 2, cyy = J.A[1] - 4;
        b += `<ellipse cx="${cx}" cy="${cyy}" rx="${(J.K[0] - J.T[0]) / 2 + 50}" ry="62" fill="none" stroke="${NB.zapDk}" stroke-width="7" stroke-dasharray="18 14" stroke-dashoffset="${-t * 30}" opacity="${own}"/>`;
        b += lab(KX - 20, FY + 76, 'じぶんの あしじゃ ないみたい', own, { col: NB.zapDk, size: 44 });
      }
      b += kidShow('S', t, 520, FY + 6, { s: 1.1, start: cue(2) + 0.6, n: 0, side: 'right', look: [8, 5] });
      out += g(b, { o: B });
    }
    return out;
  },
});

// 6. せいざを やめて 足を のばすと 血が どっと もどる → おやすみ していた 神経が いっせいに 合図 →「ジンジン」。少し たつと 山、しばらく まつと きえる
function tingleGraph(t, t0) {
  const W = 880, H = 480, OX = -350, OY = 126, PXM = 66, YH = 196;
  const f = m => m <= 3 ? 0.35 + 0.65 * Math.sin(m / 3 * Math.PI / 2) : Math.pow(Math.max(0, Math.cos((m - 3) / 7 * Math.PI / 2)), 1.7);
  const X = m => OX + 30 + m * PXM, Y = v => OY - v * YH;
  const mNow = 10 * prog(t, t0 + 0.6, 4.4);
  let c = card(W, H);
  c += text(-W / 2 + 40, -H / 2 + 48, 'ジンジン・チクチクの つよさ', { size: 38, w: 900, anchor: 'start', fill: NB.zapDk });
  c += `<path d="M ${OX} ${OY - YH - 30} L ${OX} ${OY} L ${OX + 30 + 10.6 * PXM} ${OY}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  [[0, 'やめて すぐ'], [3, '3ぷん'], [5, '5ふん'], [10, '10ぷん']].forEach(([m, s]) => { c += `<line x1="${X(m)}" y1="${OY}" x2="${X(m)}" y2="${OY + 14}" stroke="${C.ink}" stroke-width="5"/>` + ctext(X(m) + (m === 0 ? 20 : 0), OY + 46, s, { size: 32, w: 900 }); });
  if (mNow > 0) {
    let d = '', ar = `M ${X(0)} ${OY}`;
    for (let m = 0; m <= mNow + 1e-6; m += 0.1) { d += (d ? ' L ' : 'M ') + X(m).toFixed(1) + ' ' + Y(f(m)).toFixed(1); ar += ` L ${X(m).toFixed(1)} ${Y(f(m)).toFixed(1)}`; }
    ar += ` L ${X(mNow).toFixed(1)} ${OY} Z`;
    c += `<path d="${ar}" fill="${NB.zapLt}"/><path d="${d}" fill="none" stroke="${NB.zap}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
    c += `<circle cx="${X(mNow)}" cy="${Y(f(mNow))}" r="14" fill="#fff" stroke="${NB.zapDk}" stroke-width="6"/>`;
  }
  const pk = prog(t, t0 + 0.6 + 4.4 * 0.3, 0.4);
  if (pk > 0) c += g(`<line x1="${X(3)}" y1="${OY}" x2="${X(3)}" y2="${Y(1) + 14}" stroke="${NB.zapDk}" stroke-width="4" stroke-dasharray="8 8"/>` + lab(X(3) + 200, Y(1) - 44, 'いちばん つよい', 1, { col: NB.zapDk, size: 34 }), { o: pk });
  const gk = prog(t, t0 + 0.6 + 4.4 * 0.75, 0.4);
  if (gk > 0) c += g(ctext(X(8.2), Y(0.72), 'きえて いく', { size: 38, w: 900, fill: C.accent }) + arrow2(X(7.9), Y(0.56), X(9.0), Y(0.14), C.accent, 9), { o: gk });
  c += text(W / 2 - 30, H / 2 - 30, 'おとな 6にんで しらべた けんきゅうから', { size: 26, w: 700, anchor: 'end', fill: C.muted });
  return c;
}
SCENES.push({
  id: 'tingle',
  draw(t) {
    const FY = 740, mv = eio(prog(t, cue(4) - 0.9, 0.8)), S = lerp(1.95, 1.5, mv), LX = lerp(640, 250, mv), SX = LX + 130;
    let out = paperBg() + topBadge() + floorLine(FY);
    const ext = prog(t, cue(0) + 2.2, 0.5);                     // 足を のばす
    const back2 = eo(prog(t, cue(1) + 0.6, 1.0)), rush = win(t, cue(1) + 0.6, cue(2) + 0.6, 0.5);
    const wake = prog(t, cue(2) + 1.6, 0.8), zz = prog(t, cue(2) + 2.6, 0.5);
    const face = zz > 0.3 ? { eyes: 'wide', mouth: 'o', look: [8, 6] } : { look: [6, 4] };
    if (ext < 1) out += putKid(sideKid(NOW.t, POSES.seiza, { inner: J => vessel(J, t, { flow: 0.15 }) + nerveLine(J, t, { awake: 0.1, toHead: false, pulse: 0 }), mouth: 'flat', look: [-3, 5] }), SX, FY, S, 1 - ext);
    if (ext > 0) {
      out += putKid(sideKid(NOW.t, POSES.long, {
        inner: J => vessel(J, t, { flow: lerp(0.15, 1, back2), rush }),
        over: J => nerveLine(J, t, { awake: lerp(0.1, 1, wake), pulse: 6, sp: 0.8, t0: cue(2) + 1.6 }),
        ...face,
      }), LX, FY, S, ext);
      const J = jointsAt(POSES.long, LX, FY, S);
      out += tag((J.K[0] + J.A[0]) / 2 - 30, J.K[1] - 8, J.K[0] + 130, J.K[1] - 150, 'ちが どっと もどる', win(t, cue(1) + 1.2, cue(2) + 2.4, 0.4), { col: NB.bloodDk, size: 44 });
      out += zaps(J.A[0] - 10, J.A[1] - 20, t, { o: zz, R: 110, n: 7, a0: -175, a1: 40, k: 1.3 });
      out += zaps(J.K[0], J.K[1] - 10, t + 0.4, { o: zz, R: 84, n: 3, a0: -140, a1: -40 });
      out += burst(J.A[0] + 60, FY - 400, 'ジンジン', t, cue(3) + 0.5, { size: 74, shake: 3 });
      out += burst(J.A[0] + 310, FY - 215, 'ピリピリ', t, cue(3) + 1.3, { size: 54, shake: 3, end: cue(4) - 0.6 });
    }
    // グラフ
    const gO = prog(t, cue(4) - 0.3, 0.5);
    if (gO > 0) out += g(tingleGraph(t, cue(4)), { x: 1390, y: 350, o: gO, s: lerp(0.95, 1, eo(gO)) });
    out += kidShow('K', t, 1030, 838, { s: 0.7, start: cue(4) + 3.0, n: 1, bubble: false });
    out += talkBubble('K', 1410, 668, 1124, 738);
    return out;
  },
});

// 7. しびれた 足は ゆかを ふむ かんじも わからない → すぐ 歩くと ふらふら → すわった まま 足を のばして まつ
SCENES.push({
  id: 'wobble',
  draw(t) {
    const FY = 760;
    let out = paperBg() + topBadge() + floorLine(FY);
    const sit = prog(t, cue(2) - 0.4, 0.5);
    if (sit < 1) {
      const KX = 560, walk = prog(t, cue(1) + 0.4, 0.5);
      const wob = Math.sin(t * 3.4) * 11 * walk, dx = 380 * eio(prog(t, cue(1) + 0.2, 1.6)) + Math.sin(t * 1.7) * 60 * walk;
      let a = `<g transform="translate(${dx.toFixed(1)} 0) rotate(${wob.toFixed(2)} ${KX} ${FY})">` + kidShow('B', t, KX, FY - 4, { s: 1.45, start: 0.2, n: 0, pose: walk > 0.3 ? 'shrug' : 'stand', eyes: 'wide', mouth: walk > 0.3 ? 'o' : 'flat', look: [0, 7], bubble: false }) + `</g>`;
      a += zaps(KX + dx, FY - 30, t, { o: prog(t, 0.8, 0.4), R: 120, n: 5, a0: -200, a1: 20, ry: 0.6 });
      a += burst(KX - 160, 330, 'ふらふら', t, cue(1) + 1.8, { size: 64, shake: 4, col: C.redUi });
      a += pop(warnIcon(1.7), t, cue(1) + 3.0, 1460, 380);
      a += lab(1460, 540, 'ころびやすい', prog(t, cue(1) + 3.4, 0.4), { col: C.red, size: 50 });
      // ルーペ：足の うらと ゆか
      const zO = win(t, cue(0) + 0.8, cue(1) + 0.2, 0.4);
      if (zO > 0) {
        const LX = 1320, LY = 420, R = 270;
        let c = `<rect x="${-R}" y="110" width="${R * 2}" height="${R}" fill="${NB.floor}"/><line x1="${-R}" y1="110" x2="${R}" y2="110" stroke="${NB.floorLn}" stroke-width="8"/>`;
        c += `<rect x="-70" y="${-R}" width="130" height="${R + 40}" fill="${NB.skin}"/><path d="M -70 20 Q -90 110 -40 110 L 170 110 Q 220 110 210 70 Q 196 36 120 30 L 60 20 Z" fill="${NB.skin}"/><path d="M -70 20 Q -90 110 -40 110 L 170 110" fill="none" stroke="${NB.skinLn}" stroke-width="6"/>`;
        for (let i = 0; i < 4; i++) { const x = -30 + i * 60, u = (t * 0.9 + i * 0.25) % 1; c += g(arrow2(x, 200, x, 138, C.muted, 9), { y: -u * 16, o: 0.35 + 0.3 * Math.sin(Math.PI * u) }); }
        c += zzz(60, 40, t, 0.9, C.blueUi, 0.9);
        let z = `<clipPath id="wlens"><circle cx="0" cy="0" r="${R}"/></clipPath><circle r="${R}" fill="${C.paperSoft}"/><g clip-path="url(#wlens)">${c}</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/>`;
        z += `<rect x="150" y="224" width="40" height="170" rx="20" fill="${C.ochre}" transform="rotate(-38 170 224)"/>`;
        a += `<line x1="${KX + 60}" y1="${FY - 20}" x2="${LX - R * 0.8}" y2="${LY + R * 0.6}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 12" opacity="${zO}"/>`;
        a += g(z, { x: LX, y: LY, o: zO, s: lerp(0.9, 1, eo(zO)) });
        a += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(0) + 2.6, LX + 150, LY - 120, { end: cue(1) + 0.2 });
        a += lab(LX, FY + 70, 'ふんで いる かんじが わからない', zO * prog(t, cue(0) + 2.2, 0.4), { size: 40 });
      }
      out += g(a, { o: 1 - sit });
    }
    if (sit > 0) {
      const LX = 520, S = 1.7, J = jointsAt(POSES.long, LX, FY, S);
      let b = putKid(sideKid(NOW.t, POSES.long, { look: [6, 3] }), LX, FY, S);
      b += zaps(J.A[0] - 10, J.A[1] - 20, t, { o: 1 - 0.7 * prog(t, cue(2) + 3.0, 2.5), R: 100, n: 5, a0: -170, a1: 30 });
      b += lab(LX + 150, FY + 70, 'すわった まま あしを のばす', prog(t, cue(2) + 0.6, 0.4), { col: C.accent, size: 44 });
      b += pop(g(clockIcon(120, ((t - cue(2)) * 50) % 360), {}), t, cue(2) + 2.6, 1340, 420);
      b += pop(badge('まつ', { fill: C.accent, size: 60, pad: 50 }), t, cue(2) + 3.2, 1340, 630);
      b += pop(g(okIcon(), { s: 2.2 }), t, cue(2) + 3.6, 1560, 300);
      out += g(b, { o: sit });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -570, as = OPTS[0][1];
      let a = pop(card(1320, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, as, { size: fit(as, 1080, 50, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ちが ちょろちょろ', NB.bloodDk], ['しんけいが おやすみ', C.blueUi], ['ちが もどると ジンジン', NB.zapDk]], t, 960, 600, { start: 2.4, step: 1.4, size: 40, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const items = [
        [okIcon(), 'すぐ たたずに、すわった まま あしを のばす', C.accent, cue(1)],
        [clockIcon(26, 60), 'ジンジンが なんぷんで きえるか、とけいで みる', C.ink, cue(2)],
        [warnIcon(0.5), 'わざと ながく せいざを して、ためさない', C.red, cue(3)],
        [warnIcon(0.5), 'あるきまわらない。たつ ときは かべや おとなに つかまる', C.red, cue(4)],
        [okIcon(), 'せいざの しびれは、しばらく すると きえる', C.accent, cue(5)],
        [warnIcon(0.5), 'ずっと きえない ときは、おとなに いって おいしゃさんへ', C.red, cue(6)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 94); });
      // 絵
      const PX = 1580, PYc = 500, FY = 150;
      let p = card(540, 580, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3);
      // ① すわった まま 足を のばして、時計を 見る
      const p1 = ph(cue(1) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        const J = jointsAt(POSES.long, -120, FY, 1.0);
        let q = floorLine(FY, -250, 250) + putKid(sideKid(NOW.t, POSES.long, { look: [7, -4] }), -120, FY, 1.0);
        q += zaps(J.A[0] - 6, J.A[1] - 14, t, { o: 1 - 0.75 * prog(t, cue(2) + 3.0, 3.0), R: 70, n: 5, a0: -170, a1: 30, k: 0.7 });
        q += pop(g(clockIcon(84, ((t - cue(2)) * 50) % 360), {}), t, cue(2) + 0.2, 140, -150);
        q += g(ctext(0, 236, 'なんぷんで きえる？', { size: 40, w: 900 }), { o: prog(t, cue(2) + 1.0, 0.4) });
        p += g(q, { o: p1 });
      }
      // ② わざと ためさない
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        const J = jointsAt(POSES.seiza, 10, FY, 1.15);
        let q = floorLine(FY, -250, 250) + putKid(sideKid(NOW.t, POSES.seiza, { mouth: 'flat', look: [-3, 5] }), 10, FY, 1.15);
        q += zaps((J.A[0] + J.T[0]) / 2 - 6, J.A[1], t, { R: 64, n: 3, a0: -200, a1: -110, k: 0.7 });
        q += g(clockIcon(60, (t * 200) % 360), { x: -170, y: -190 }) + ctext(-170, -100, 'ながーく', { size: 34, w: 900, fill: C.muted });
        q += g(cross(0, 0, 1.5), { x: 30, y: -40, o: prog(t, cue(3) + 1.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 1.6, 0.3))) });
        q += ctext(0, 236, 'わざと ためさない', { size: 42, w: 900, fill: C.red });
        p += g(q, { o: p2 });
      }
      // ③ 歩きまわらない。立つ ときは かべや 大人に つかまる
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = floorLine(FY, -250, 250) + `<rect x="138" y="-250" width="100" height="${FY + 250}" fill="#e6dcc6" stroke="${NB.floorLn}" stroke-width="5"/>` + ctext(188, -200, 'かべ', { size: 30, w: 900, fill: C.muted });
        q += kidShow('B', 99, 30, FY - 2, { s: 0.92, start: 0, n: 2, enter: 'pop', pose: 'point', eyes: 'open', mouth: 'smile', look: [5, 4], bubble: false });
        q += zaps(30, FY - 20, t, { R: 84, n: 4, a0: -200, a1: 20, ry: 0.6, k: 0.7 });
        q += ctext(0, 236, 'かべや おとなに つかまる', { size: 38, w: 900, fill: C.red });
        p += g(q, { o: p3 });
      }
      // ④ しばらく すると きえる。きえない ときは お医者さんへ
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        const doc = prog(t, cue(6) - 0.1, 0.4);
        let q = '';
        if (doc < 1) q += g(floorLine(FY, -250, 250) + putKid(sideKid(NOW.t, POSES.long, { eyes: 'smile', mouth: 'open', look: [0, 0] }), -120, FY, 1.0) + g(okIcon(), { x: 140, y: -150, s: 2.4 }) + ctext(0, 236, 'しばらく すると きえる', { size: 40, w: 900, fill: C.accent }), { o: 1 - doc });
        if (doc > 0) {
          const J = jointsAt(POSES.long, 0, 0, 0.66);
          let d = floorLine(-70, -250, 250) + putKid(sideKid(NOW.t, POSES.long, { mouth: 'flat', look: [6, 5] }), -150, -70, 0.66) + zaps(-150 + J.A[0], -70 + J.A[1] - 10, t, { R: 50, n: 4, a0: -170, a1: 30, k: 0.5 });
          d += g(clockIcon(46, (t * 200) % 360), { x: 160, y: -200 }) + ctext(160, -128, 'ずっと', { size: 32, w: 900, fill: C.muted });
          d += g(arrow2(0, -36, 0, 22, C.ink, 12), {});
          d += g(`<rect x="-78" y="-40" width="156" height="110" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="M -96 -36 L 0 -104 L 96 -36 Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M 0 -14 L 0 44 M -29 15 L 29 15" stroke="${C.accent}" stroke-width="18"/>`, { x: 0, y: 130, s: 0.8 });
          d += ctext(0, 236, 'おとなに いおう', { size: 40, w: 900 });
          q += g(d, { o: doc });
        }
        p += g(q, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして あしが しびれるの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
