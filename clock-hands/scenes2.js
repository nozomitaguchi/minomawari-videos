// みのまわり図鑑 動画「とけいの はりは どうして いつも おなじ はやさで すすむの？」
// 出どころ：everyday-trivia trivia/clock-hands.md（メモ：ideas/notes/clock-hands.md）
// 色の約束：びょうしん＝あか、すいしょう＝みずいろ、モーターの じしゃく＝あか（N）と あお（S）、
//           はぐるま＝びょうしん ももいろ・ふんしん きいろ・じしん みどり、でんきの あいず＝きいろ。
// 絵の約束：はりも はぐるまも、とけいまわり（みぎまわり）に すすむ。となりの はぐるまは ぎゃくに まわる。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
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
const f1 = v => (Math.round(v * 10) / 10).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const mod = (a, n) => ((a % n) + n) % n;
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// まるい まど（おおきく みる）
const lensWin = (id, x, y, r, inner, o = 1, bg = '#fff') => o <= 0 ? '' : g(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 12}" fill="#fff" filter="url(#shadow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`, { o });

// ---------- この動画の絵 ----------
const CK = {
  sec: '#e8412c', quartz: '#6cc6ea', quartzD: '#2a86b6', quartzL: '#d3f0fb', N: '#e8412c', S: '#2f7de1',
  gS: '#f29bb8', gM: '#f2c53a', gH: '#58b872', metal: '#aab7c4', metalD: '#74808c',
  wall: '#f7ecd4', wallD: '#efdfbf', floor: '#d8b98e', face: '#fffdf6', rim: '#6b4a2f', wood: '#9a6a43', woodD: '#74502f',
  elec: '#f5b800', iron: '#bcc5cd', ironD: '#7f8a94', coil: '#cf7f3c',
};
const OPTS = [['①', 'ちいさな ふりこが、ゆれて いる'], ['②', 'すいしょうと いう いしが、ふるえて いる'], ['③', 'でんちの でんきの つよさで、きまる']];
// びょうしんの「カチッ」：x びょうめに、つぎの めもりへ ぱっと うごく
const tickEase = x => { const n = Math.floor(x), fr = x - n; return n + back(clamp(fr / 0.16)); };

// とけいの もじばん。sec / min / hr：はりの かく（ど。0 は ま上、みぎまわり）。null なら かかない
function clockFace(r, { sec = null, min = null, hr = null, nums = true, rim = CK.rim, minCol = C.ink, hrCol = C.ink, secCol = CK.sec, face = CK.face } = {}) {
  let o = `<circle r="${f1(r * 1.09)}" fill="${rim}"/><circle r="${r}" fill="${face}"/>`;
  for (let i = 0; i < 60; i++) { const big = i % 5 === 0; o += `<line x1="0" y1="${f1(-r * 0.94)}" x2="0" y2="${f1(-r * (big ? 0.83 : 0.89))}" stroke="${C.ink}" stroke-width="${f1(big ? r * 0.028 : r * 0.012)}" stroke-linecap="round" transform="rotate(${i * 6})"/>`; }
  if (nums) for (let n = 1; n <= 12; n++) { const a = n * 30 * Math.PI / 180; o += ctext(Math.sin(a) * r * 0.68, -Math.cos(a) * r * 0.68 + r * 0.01, String(n), { size: Math.round(r * 0.17), w: 900, ls: 0 }); }
  const hand = (ang, len, w, col, tail = 0) => `<line x1="0" y1="${f1(len * tail)}" x2="0" y2="${f1(-len)}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" transform="rotate(${f1(ang)})"/>`;
  if (hr !== null) o += hand(hr, r * 0.46, r * 0.065, hrCol);
  if (min !== null) o += hand(min, r * 0.72, r * 0.045, minCol);
  if (sec !== null) o += hand(sec, r * 0.82, r * 0.022, secCol, 0.22) + `<circle r="${f1(r * 0.045)}" fill="${secCol}"/>`;
  return o + `<circle r="${f1(r * 0.028)}" fill="${C.ink}"/>`;
}
// はぐるま。n：はの かず、rot：まわった かく（ラジアン）。はの おおきさは r / n が おなじなら かみあう
function gear(r, n, rot, col, { th = 8, holes = 5, hub = true } = {}) {
  const st = Math.PI * 2 / n, ro = r + th, ri = r - th; let d = '';
  for (let i = 0; i < n; i++) {
    const a = rot + i * st;
    [[-0.27, ri], [-0.13, ro], [0.13, ro], [0.27, ri]].forEach(([k, rr], j) => { d += (i + j ? 'L' : 'M') + f1(Math.cos(a + k * st) * rr) + ' ' + f1(Math.sin(a + k * st) * rr); });
  }
  const dk = mix(col, '#000000', 0.3);
  let o = `<path d="${d}Z" fill="${col}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/>`;
  if (holes && r > 60) for (let i = 0; i < holes; i++) { const a = rot + i * Math.PI * 2 / holes; o += `<circle cx="${f1(Math.cos(a) * r * 0.56)}" cy="${f1(Math.sin(a) * r * 0.56)}" r="${f1(r * 0.17)}" fill="${dk}" opacity="0.4"/>`; }
  if (hub) o += `<circle r="${f1(Math.max(8, r * 0.14))}" fill="${dk}"/><circle r="${f1(Math.max(3, r * 0.05))}" fill="#fff" opacity="0.85"/>`;
  return o;
}
// A（は nA まい、かく rotA）と かみあう B（は nB まい）の かく。theta：A から B への むき
const meshRot = (rotA, nA, nB, theta = 0) => theta + Math.PI + Math.PI / nB - (rotA - theta) * nA / nB;
// すいしょう（ふたまたの フォークの かたち）。(0,0) は ねもとの した。ph：ふるえの いち、amp：ふるえの はば
function fork(h, ph = 0, amp = 0, { w = 150 } = {}) {
  const b = h * 0.34, tn = w * 0.31, x1 = w / 2, x0 = x1 - tn, mid = -(b + h) / 2;
  const tine = (sg, d, fill, op = 1) => `<path d="M ${sg * x1} ${f1(-b + 12)} Q ${sg * x1} ${f1(mid)} ${f1(sg * (x1 + d))} ${-h} L ${f1(sg * (x0 + d))} ${-h} Q ${sg * x0} ${f1(mid)} ${sg * x0} ${f1(-b + 12)} Z" fill="${fill}" opacity="${op}"/>`;
  const dx = amp * Math.sin(ph);
  let o = '';
  if (amp > 0.5) [-1, 1].forEach(sg => { o += tine(sg, amp, CK.quartz, 0.25) + tine(sg, -amp, CK.quartz, 0.25); });
  o += `<path d="M ${-x1} ${f1(-b)} L ${-x1} -14 Q ${-x1} 0 ${-x1 + 14} 0 L ${x1 - 14} 0 Q ${x1} 0 ${x1} -14 L ${x1} ${f1(-b)} L ${x0} ${f1(-b)} Q 0 ${f1(-b + tn * 1.2)} ${-x0} ${f1(-b)} Z" fill="${CK.quartz}"/>`;
  [-1, 1].forEach(sg => {
    o += tine(sg, dx, CK.quartz);
    o += `<path d="M ${f1(sg * (x1 - tn * 0.3))} ${f1(-b)} Q ${f1(sg * (x1 - tn * 0.3))} ${f1(mid)} ${f1(sg * (x1 - tn * 0.3 + dx))} ${-h + 14}" fill="none" stroke="${CK.quartzL}" stroke-width="${f1(tn * 0.2)}" stroke-linecap="round" opacity="0.9"/>`;
  });
  o += `<rect x="${f1(-x1 + 14)}" y="${f1(-b * 0.62)}" width="${f1(w - 28)}" height="${f1(b * 0.3)}" rx="6" fill="${CK.quartzD}" opacity="0.55"/>`;
  return o;
}
// ふるい おおきな ふりこどけい。sw：ふりこの かく（ど）
function grandfather(sw) {
  let o = `<path d="M -116 -250 L 0 -306 L 116 -250 Z" fill="${CK.woodD}"/><rect x="-96" y="-252" width="192" height="500" rx="12" fill="${CK.wood}"/><rect x="-114" y="232" width="228" height="28" rx="8" fill="${CK.woodD}"/>`;
  o += g(clockFace(64, { min: 60, hr: 305, nums: false, rim: CK.woodD }), { x: 0, y: -162 });
  o += `<rect x="-64" y="-72" width="128" height="286" rx="10" fill="#f6ecd6" stroke="${CK.woodD}" stroke-width="6"/>`;
  o += `<g transform="translate(0 -58) rotate(${f1(sw)})"><rect x="-4" y="0" width="8" height="200" fill="#b98a2e"/><circle cx="0" cy="208" r="28" fill="#e9b93a" stroke="#b98a2e" stroke-width="5"/><circle cx="-8" cy="200" r="8" fill="#fff" opacity="0.5"/></g><circle cx="0" cy="-58" r="8" fill="${CK.woodD}"/>`;
  return o;
}
// かんでんち（みぎが ＋）
const battery = () => `<rect x="-100" y="-38" width="192" height="76" rx="12" fill="#3b4652"/><rect x="26" y="-38" width="66" height="76" rx="12" fill="#d9a441"/><rect x="26" y="-38" width="16" height="76" fill="#d9a441"/><rect x="92" y="-15" width="14" height="30" rx="4" fill="${CK.metal}"/>` + ctext(-58, 2, '−', { size: 48, w: 900, fill: '#fff' }) + ctext(60, 2, '＋', { size: 40, w: 900, fill: '#3b4652' });
// うでどけい
const wristwatch = (t, r = 90) => `<rect x="${-r * 0.6}" y="${-r * 2}" width="${r * 1.2}" height="${r * 4}" rx="${r * 0.22}" fill="#5c6873"/><rect x="${-r * 0.6}" y="${-r * 2}" width="${r * 1.2}" height="${r * 4}" rx="${r * 0.22}" fill="none" stroke="#444c54" stroke-width="4"/>` + clockFace(r, { sec: 6 * tickEase(t), min: 60, hr: 305, nums: false, rim: '#8a97a3' });
// かいろ（IC）
const icChip = (s = 1) => `<g transform="scale(${s})">${[-30, 0, 30].map(y => `<rect x="-66" y="${y - 6}" width="132" height="12" rx="4" fill="${CK.metal}"/>`).join('')}<rect x="-48" y="-48" width="96" height="96" rx="12" fill="#2f3840"/><circle cx="-30" cy="-30" r="6" fill="#59656f"/></g>`;
// でんきの あいず（しかくい やま）が せんを つたわる。times：みぎはしに つく じこく
function pulseLine(x1, x2, y, t, times, { speed = 520, h = 34, w = 30, col = CK.elec, sw = 8 } = {}) {
  const xs = times.map(P => x2 - (P - t) * speed).filter(x => x > x1 + w && x < x2 - w / 2).sort((a, b) => a - b);
  let d = `M ${x1} ${y}`;
  xs.forEach(x => { d += ` L ${f1(x - w / 2)} ${y} L ${f1(x - w / 2)} ${y - h} L ${f1(x + w / 2)} ${y - h} L ${f1(x + w / 2)} ${y}`; });
  return `<path d="${d} L ${x2} ${y}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// じしゃくの モーター。ang：まんなかの じしゃくの かく（ど）、topN：うえの はしが N か、on：じしゃくに なって いる つよさ
function motor(ang, topN, on) {
  const pc = n => mix(CK.iron, n ? CK.N : CK.S, 0.22 + 0.78 * on), st = `stroke="${CK.ironD}" stroke-width="4" stroke-linejoin="round"`;
  let o = `<path d="M -330 -200 L 56 -200 L 56 -140 L -268 -140 L -268 140 L 56 140 L 56 200 L -330 200 Z" fill="${CK.iron}" ${st}/>`;
  o += `<path d="M -56 -200 L 56 -200 L 56 -88 A 104 104 0 0 0 -56 -88 Z" fill="${pc(topN)}" ${st}/><path d="M -56 200 L 56 200 L 56 88 A 104 104 0 0 1 -56 88 Z" fill="${pc(!topN)}" ${st}/>`;
  o += g(ctext(0, -152, topN ? 'N' : 'S', { size: 54, w: 900, fill: '#fff', ls: 0 }) + ctext(0, 156, topN ? 'S' : 'N', { size: 54, w: 900, fill: '#fff', ls: 0 }), { o: 0.3 + 0.7 * on });
  o += `<rect x="-356" y="-104" width="116" height="208" rx="18" fill="${CK.coil}"/>` + [...Array(9)].map((_, i) => `<line x1="-356" y1="${-84 + i * 21}" x2="-240" y2="${-76 + i * 21}" stroke="#a45f25" stroke-width="5"/>`).join('');
  const a = ang * Math.PI / 180;
  o += `<g transform="rotate(${f1(ang)})"><path d="M -90 0 A 90 90 0 0 1 90 0 Z" fill="${CK.N}"/><path d="M -90 0 A 90 90 0 0 0 90 0 Z" fill="${CK.S}"/></g><circle r="90" fill="none" stroke="${C.ink}" stroke-width="5"/>`;
  o += ctext(Math.sin(a) * 50, -Math.cos(a) * 50 + 2, 'N', { size: 46, w: 900, fill: '#fff', ls: 0 }) + ctext(-Math.sin(a) * 50, Math.cos(a) * 50 + 2, 'S', { size: 46, w: 900, fill: '#fff', ls: 0 });
  return o + `<circle r="15" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`;
}
// おとの もじ「カチッ」
function kachi(x, y, age, str = 'カチッ', { size = 64, life = 0.6, col = CK.sec } = {}) {
  if (age < 0 || age > life) return '';
  const k = age / life;
  return g(ctext(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), { x, y: y - 30 * eo(k), s: Math.max(back(clamp(age / 0.16)), 0.001), o: 1 - prog(age, life - 0.2, 0.2), r: -6 });
}
// おへや（かべ と ゆか）
const room = () => `<rect width="1920" height="1080" fill="${CK.wall}"/>` + [...Array(13)].map((_, i) => `<rect x="${i * 160 - 20}" y="0" width="60" height="846" fill="${CK.wallD}" opacity="0.5"/>`).join('') + `<rect x="0" y="846" width="1920" height="234" fill="${CK.floor}"/><rect x="0" y="834" width="1920" height="14" fill="#c7a373"/>`;
// せんの うえの てん（pts を つないだ みちの、u の ところ）
function alongPts(pts, u) {
  const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = ls.reduce((a, b) => a + b, 0);
  let d = mod(u, 1) * tot;
  for (let i = 0; i < ls.length; i++) { if (d <= ls[i]) { const k = d / ls[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= ls[i]; }
  return pts[pts.length - 1];
}
const wire = (pts, col = '#59656f', w = 7) => `<path d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// 1. つかみ：びょうしんの カチッ。どうして おなじ はやさ？
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), CX = 1330, CY = 424;
    let out = room();
    out += g(clockFace(270, { sec: 6 * tickEase(t), min: 50, hr: 305 }), { x: CX, y: CY });
    // カチッ
    if (t > c0 + 0.2 && t < c2 - 0.3) { const n = Math.floor(t), fr = t - n; out += kachi(1770, n % 2 ? 250 : 620, fr, 'カチッ', { size: 68 }); }
    out += kidShow('S', t, 190, 846, { s: 0.62, start: 0.1, n: 0, look: [8, -8], bubble: false });
    out += kidShow('B', t, 400, 846, { s: 0.62, start: 0.3, n: 1, look: [8, -8], size: 42 });
    // きのうも きょうも
    out += pop(badge('きのうも', { fill: C.blueUi, size: 50 }), t, c2 + 0.2, 400, 210, { end: c3 - 0.1 });
    out += pop(badge('きょうも', { fill: C.accent, size: 50 }), t, cueF(2, 0.3), 730, 210, { end: c3 - 0.1 });
    out += lab(565, 340, 'いつも おなじ はやさ', win(t, cueF(2, 0.55), c3 - 0.1, 0.3), { size: 56, col: C.redUi });
    out += pop(bigQ(150), t, cueF(3, 0.4), 250, 230);
    out += lab(640, 230, 'どうして おなじ はやさ？', win(t, c3 + 0.3, 1e9, 0.3), { size: 52, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">とけいの <tspan fill="${CK.sec}">はり</tspan>は どうして</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="94" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">いつも <tspan fill="${C.blueUi}">おなじ はやさ</tspan>で すすむの？</text>`, { x: 960, y: 470, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(clockFace(110, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), t, tt0 + 1.6, 960, 700);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'とけいの なかで、1びょうを きめて いるのは？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330;
    let ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/>`;
    ab += g(clockFace(84, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), { x: 0, y: -14 }) + g(bigQ(70), { x: 84, y: 84 });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += kidShow('S', t, 1770, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1580, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. とけいは くりかえしを かぞえる。むかしは ふりこ、いまは すいしょう
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += lab(960, 172, 'おなじ はやさの くりかえしを かぞえる', prog(t, cueF(0, 0.35), 0.3), { size: 50, col: C.accent });
    // ひだり：ふりこ
    const st = c0 + 0.4, n = Math.max(0, Math.floor(t - st) + 1), fr = t - st - Math.floor(t - st);
    let a = card(760, 540) + g(grandfather(-8 * Math.cos(Math.PI * (t - st))), { x: -200, y: 6, s: 0.9 });
    a += ctext(160, -196, 'ゆれた かず', { size: 40, w: 900, fill: C.muted });
    a += `<rect x="30" y="-150" width="260" height="170" rx="26" fill="${C.ochreSoft}"/>` + g(ctext(0, 0, String(n), { size: 120, w: 900, fill: C.ochre, ls: 0 }), { x: 160, y: -62, s: lerp(1.25, 1, eo(clamp(fr / 0.25))) });
    a += g(ctext(160, 86, 'ふりこの ゆれ', { size: 46, w: 900, fill: CK.woodD }), { o: prog(t, cueF(1, 0.45), 0.3) });
    a += pop(badge('むかしの おおきな とけい', { fill: CK.woodD, size: 36 }), t, c1 + 0.2, 160, 184);
    out += pop(a, t, c0 + 0.2, lerp(960, 500, eio(prog(t, c2 - 0.9, 0.7))), 516);
    // みぎ：すいしょう
    let b = card(760, 540) + g(clockFace(130, { sec: 6 * tickEase(t), min: 50, hr: 305 }), { x: -200, y: -10 });
    b += `<line x1="-200" y1="-10" x2="60" y2="-70" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>`;
    b += lensWin('cn1', 180, -70, 120, g(fork(190, t * 40, 9, { w: 80 }), { x: 180, y: 30 }), 1, '#f2fbfe');
    b += kachi(60, -196, mod(t * 2.2, 1) * 0.6, 'ブルブル', { size: 34, life: 0.6, col: CK.quartzD });
    b += g(ctext(180, 106, 'すいしょうの ふるえ', { size: 44, w: 900, fill: CK.quartzD }), { o: prog(t, cueF(2, 0.5), 0.3) });
    b += pop(badge('いまの でんちの とけい', { fill: C.blueUi, size: 36 }), t, c2 + 0.5, 180, 184);
    out += pop(b, t, c2 - 0.2, 1420, 516);
    return out;
  },
});

// 4. すいしょうは でんきで ふるえる。1びょうかんに 32768かい
SCENES.push({
  id: 'quartz',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), FX = 820, FY = 720, H = 470;
    let out = paperBg();
    const vib = prog(t, cueF(1, 0.3), 0.6), aO = 1 - prog(t, c1 - 0.4, 0.4);
    // うでどけい と、おおきく した すいしょう
    out += g(`<path d="M 250 400 L ${FX - 80} ${FY - H} M 250 400 L ${FX - 80} ${FY}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`, { o: prog(t, c0 + 0.5, 0.4) * aO });
    out += pop(wristwatch(t, 84), t, 0.2, 250, 400);
    out += g(ctext(250, 610, 'うでどけい', { size: 38, w: 900, fill: C.muted }), { o: prog(t, 0.5, 0.3) * aO });
    out += pop(fork(H, t * 40, 16 * vib), t, c0 + 0.6, FX, FY, { d: 0.5 });
    out += tag(FX - 52, FY - 70, 585, 596, 'すいしょう', prog(t, c0 + 1.0, 0.3), { size: 46, col: CK.quartzD });
    // ながさ 3ミリほど・フォークの かたち
    const dO = prog(t, cueF(0, 0.22), 0.3) * aO, DX = FX + 140;
    out += g(`<path d="M ${DX - 18} ${FY - H} h 36 M ${DX - 18} ${FY} h 36 M ${DX} ${FY - H} V ${FY}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`, { o: dO });
    out += lab(1210, 400, 'ながさ 3ミリほど', dO, { size: 52, col: C.accent });
    out += lab(1270, 540, 'ふたまたの フォークの かたち', prog(t, cueF(0, 0.6), 0.3) * aO, { size: 44 });
    // でんきを ながすと ふるえる
    const eO = prog(t, c1 - 0.2, 0.4);
    if (eO > 0) {
      const W1 = [[436, 660], [FX - 76, 660]], W2 = [[FX, FY], [FX, 792], [190, 792], [190, 660], [230, 660]];
      let e = wire(W1) + wire(W2) + g(battery(), { x: 330, y: 660 }) + ctext(330, 738, 'でんち', { size: 38, w: 900, fill: C.muted });
      const fl = prog(t, cueF(1, 0.1), 0.4);
      for (let i = 0; i < 4; i++) { const p = alongPts(W1, t * 0.9 + i / 4); e += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${CK.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
      for (let i = 0; i < 8; i++) { const p = alongPts(W2, t * 0.26 + i / 8); e += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${CK.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
      out += g(e, { o: eO });
      const bz = vib;
      if (bz > 0) {
        out += g(ctext(0, 0, 'ブルブル', { size: 60, w: 900, fill: CK.quartzD, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: 590 + Math.sin(t * 31) * 5, y: 300 + Math.cos(t * 27) * 4, o: bz, r: -8 });
        out += g(ctext(0, 0, 'ブルブル', { size: 60, w: 900, fill: CK.quartzD, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: 1050 + Math.sin(t * 29 + 1) * 5, y: 650 + Math.cos(t * 33) * 4, o: bz, r: 8 });
      }
      out += lab(1230, 470, 'でんきを ながすと ふるえる', win(t, cueF(1, 0.35), c2 - 0.3, 0.3), { size: 46, col: CK.quartzD });
    }
    // 1びょうかんに 32768かい
    let m = card(760, 280) + ctext(-150, -76, '1びょうかんに', { size: 50, w: 900 }) + g(ctext(-20, 28, '32768', { size: 150, w: 900, fill: CK.quartzD, ls: 0.02 }) + text(250, 44, 'かい', { size: 64, w: 900, anchor: 'start' }), { x: -50 });
    m += g(ctext(180, -76, '（3まん 2768）', { size: 38, w: 900, fill: C.muted }), { o: prog(t, cueF(2, 0.6), 0.3) });
    out += pop(m, t, cueF(2, 0.3), 1360, 290);
    out += kidShow('S', t, 1560, 846, { s: 0.5, start: cueE(2) - 0.4, n: 0, enter: 'slideR' });
    return out + topBadge();
  },
});

// 5. はんぶん、はんぶん…と 15かい わって「1びょうに 1かい」（みせば）
const HALF = [...Array(16)].map((_, i) => 32768 >> i);
SCENES.push({
  id: 'divide',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg();
    // A：32768かいの ふるえ → 1びょうに 1かい。どうやって？
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      let l = card(620, 430) + g(fork(250, t * 40, 10, { w: 100 }), { x: -170, y: 150 }) + ctext(110, -110, 'すいしょう', { size: 44, w: 900, fill: CK.quartzD }) + ctext(110, -20, '1びょうに', { size: 40, w: 900 }) + ctext(110, 60, '32768かい', { size: 56, w: 900, fill: CK.quartzD, ls: 0 });
      let r = card(620, 430) + g(clockFace(130, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), { x: -150, y: 10 }) + ctext(140, -110, 'びょうしん', { size: 44, w: 900, fill: CK.sec }) + ctext(140, -20, '1びょうに', { size: 40, w: 900 }) + ctext(140, 60, '1かい', { size: 56, w: 900, fill: CK.sec, ls: 0 });
      a += pop(l, t, 0.2, 440, 460) + pop(r, t, 0.5, 1480, 460);
      a += g(arrow2(800, 460, 1120, 460, C.ochre, 16), { o: prog(t, 0.8, 0.3) }) + pop(bigQ(150), t, cueF(0, 0.3), 960, 330);
      a += lab(960, 760, 'どうやって、ちょうど 1びょう？', prog(t, cueF(0, 0.3), 0.3), { size: 54, col: C.redUi });
      out += g(a, { o: aO });
    }
    // B：はんぶんを 15かい
    const bO = prog(t, c1 - 0.3, 0.4);
    if (bO > 0) {
      const nMid = 10, m0 = cueE(2) + 0.25, m1 = cueF(3, 0.42);
      const T = HALF.map((_, i) => i === 0 ? cueF(1, 0.2) : i === 1 ? cueF(2, 0.36) : i === 2 ? cueF(2, 0.74) : i < 13 ? lerp(m0, m1, (i - 3) / (nMid - 1)) : cueF(3, [0.56, 0.74, 0.9][i - 13]));
      const k = Math.max(0, T.filter(x => t >= x).length - 1);
      let b = g(icChip(0.8), { x: 150, y: 186 }) + text(220, 188, 'かいろ', { size: 40, w: 900, anchor: 'start', fill: C.muted });
      b += lab(880, 172, 'はんぶん、また はんぶん…', prog(t, cueF(1, 0.45), 0.3), { size: 50, col: C.accent });
      b += g(`<rect x="-210" y="-44" width="420" height="88" rx="44" fill="${C.ochreSoft}"/>` + text(-176, 2, 'はんぶんに', { size: 38, w: 900, anchor: 'start', fill: C.ochre }) + ctext(92, 2, String(k), { size: 64, w: 900, fill: C.ochre, ls: 0 }) + text(130, 4, 'かい', { size: 38, w: 900, anchor: 'start', fill: C.ochre }), { x: 1590, y: 172, o: prog(t, cueF(1, 0.5), 0.3) });
      HALF.forEach((v, i) => {
        const x = 960 + ((i % 8) - 3.5) * 224, y = 340 + Math.floor(i / 8) * 190, last = i === 15, s = String(v);
        const hot = i <= 2 ? win(t, T[i], T[i] + 1.0, 0.2) * (i === 0 ? prog(t, c2 - 0.1, 0.1) : 1) : last ? 1 : win(t, T[i], T[i] + 0.5, 0.15);
        const fill = last ? CK.sec : CK.quartzL, col = last ? '#fff' : CK.quartzD;
        b += pop(`<rect x="-98" y="-58" width="196" height="116" rx="22" fill="${fill}" filter="url(#shadow)"/>` + (hot > 0 && !last ? `<rect x="-98" y="-58" width="196" height="116" rx="22" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="${f1(hot)}"/>` : '') + ctext(0, 3, s, { size: fit(s, 164, 60, 900), w: 900, fill: col, ls: 0 }), t, T[i], x, y);
        if (i > 0) {
          const ax = i === 8 ? 960 - 3.5 * 224 - 112 : x - 112, ao = prog(t, T[i] - 0.05, 0.2);
          b += g(`<path d="M -11 -14 L 12 0 L -11 14 Z" fill="${C.ochre}"/>`, { x: ax, y, o: ao });
        }
      });
      // はんぶんに する ようす：やまの かずが はんぶん、また はんぶん
      const wO = win(t, cueF(1, 0.5), T[13] - 0.2, 0.4);
      if (wO > 0) {
        const sq = (y, p, col) => { let d = `M 520 ${y}`; const sh = mod(t * 60, 160); for (let x = 520 - sh; x < 1500; x += p) { const xa = Math.max(520, x), xb = Math.max(520, Math.min(1500, x + p / 2)), xc = Math.min(1500, x + p); if (xc <= 520) continue; d += ` L ${f1(xa)} ${y} L ${f1(xa)} ${y - 38} L ${f1(xb)} ${y - 38} L ${f1(xb)} ${y} L ${f1(xc)} ${y}`; } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`; };
        let w = `<rect x="250" y="606" width="1420" height="222" rx="28" fill="#fff" filter="url(#shadow)"/>`;
        [['もとの ふるえ', 40, CK.quartzD, 0], ['はんぶん', 80, C.accent, 0.45], ['また はんぶん', 160, C.ochre, 0.7]].forEach(([nm, p, col, f], i) => {
          const y = 678 + i * 64, o = i ? prog(t, cueF(1, f), 0.3) : 1;
          w += g(text(496, y - 18, nm, { size: 34, w: 900, anchor: 'end', fill: col }) + sq(y, p, col), { o });
        });
        b += g(w, { o: wO });
      }
      // 1びょうに 1かいの あいず
      const sO = prog(t, T[15] + 0.3, 0.4);
      if (sO > 0) {
        const P0 = T[15] + 0.3, times = [...Array(40)].map((_, i) => P0 + 1.6 + i), nP = times.filter(P => t >= P).length, last = times[Math.max(0, nP - 1)];
        let s = pulseLine(300, 1620, 790, t, times, { speed: 420 }) + g(clockFace(70, { sec: 6 * (nP - 1 + back(clamp((t - last) / 0.16))) * (nP ? 1 : 0), min: 50, hr: 305, nums: false }), { x: 1700, y: 760 });
        s += text(300, 742, 'あいず', { size: 36, w: 900, anchor: 'start', fill: '#b98a00' });
        if (nP) s += kachi(1775, 646, t - last, 'カチッ', { size: 46 });
        out += g(b, { o: bO }); b = '';
        out += g(s, { o: sO });
        out += burst(1190, 650, '1びょうに 1かいの あいず！', t, cueF(4, 0.5), { col: CK.sec, size: 40 });
        out += pop(badge('15かい わると ちょうど 1', { fill: C.ochre, size: 42 }), t, cue(4) + 0.2, 420, 650);
      }
      if (b) out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 6. あいずの たびに じしゃくの モーターが はんかいてん → はぐるま → びょうしんが ひとめもり
SCENES.push({
  id: 'motor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const times = [...Array(40)].map((_, i) => c0 + 1.4 + i), nP = times.filter(P => t >= P).length, last = nP ? times[nP - 1] : -9;
    const turn = nP ? nP - 1 + eio(clamp((t - last - 0.12) / 0.4)) : 0, ang = 180 * turn;
    const on = nP ? Math.max(0.12, 1 - prog(t, last + 0.55, 0.3)) : 0, topN = nP % 2 === 1;
    const mv = eio(prog(t, c1 - 0.5, 0.8)), MX = lerp(800, 330, mv), MY = lerp(470, 500, mv), MS = lerp(1.25, 0.8, mv);
    // あいずの せん
    const wx = MX - 356 * MS, wy = MY + 60 * MS;
    out += pulseLine(-20, wx, wy, t, times, { speed: 520 }) + wire([[-20, MY - 60 * MS], [wx, MY - 60 * MS]], CK.elec, 8);
    out += g(motor(ang, topN, on), { x: MX, y: MY, s: MS });
    const aO = 1 - prog(t, c1 - 0.6, 0.4);
    if (aO > 0) {
      out += lab(190, 300, 'あいず', aO * prog(t, c0 + 0.3, 0.3), { size: 46, col: '#b98a00' });
      out += tag(MX + 80, MY - 50, 1380, 300, 'じしゃく', aO * prog(t, cueF(0, 0.45), 0.3), { size: 50, col: CK.sec });
      out += lab(1380, 450, 'くるっと はんかいてん', aO * prog(t, cueF(0, 0.7), 0.3), { size: 50 });
      // まわる むきの やじるし
      const ar = aO * prog(t, cueF(0, 0.7), 0.3);
      out += g(`<path d="M 126 -40 A 132 132 0 0 1 40 126" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><path d="M 40 126 l 30 -4 l -14 -28 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`, { x: MX, y: MY, o: ar, s: MS });
      if (nP && t - last < 0.7) out += kachi(1380, 610, t - last - 0.1, 'くるっ', { size: 60, life: 0.6, col: C.blueUi });
    }
    // はぐるま と びょうしん
    const bO = prog(t, c1 - 0.1, 0.5);
    if (bO > 0) {
      const phi = ang * Math.PI / 180, R0 = [330, 500], G1 = [456, 500], G2 = [636, 500];
      const r1 = meshRot(phi, 6, 36), rp = r1 + 0.3, r2 = meshRot(rp, 10, 50);
      let b = g(gear(108, 36, r1, CK.metal), { x: G1[0], y: G1[1] }) + g(gear(150, 50, r2, CK.gS, { holes: 6 }), { x: G2[0], y: G2[1] });
      b += g(gear(30, 10, rp, CK.metalD, { th: 7, holes: 0 }), { x: G1[0], y: G1[1] }) + g(gear(18, 6, phi, '#4a535c', { th: 6, holes: 0 }), { x: R0[0], y: R0[1] });
      const sa = 6 * turn;
      b += `<line x1="${G2[0]}" y1="${G2[1]}" x2="${G2[0]}" y2="${G2[1] - 126}" stroke="${CK.sec}" stroke-width="9" stroke-linecap="round" transform="rotate(${f1(sa)} ${G2[0]} ${G2[1]})"/><circle cx="${G2[0]}" cy="${G2[1]}" r="14" fill="${CK.sec}"/>`;
      // とけい
      const CX = 1500, CY = 450, R = 230;
      b += g(clockFace(R, { sec: sa, min: 50, hr: 305, minCol: '#c9c4b8', hrCol: '#c9c4b8' }), { x: CX, y: CY });
      if (nP && t > c1) { const f = 1 - prog(t, last + 0.7, 0.4); const p = (a, rr) => f1(CX + Math.cos(a) * rr) + ' ' + f1(CY + Math.sin(a) * rr); const aA = (6 * (nP - 1) - 90) * Math.PI / 180, aB = (6 * nP - 90) * Math.PI / 180; b += `<path d="M ${p(aA, R * 0.99)} A ${R * 0.99} ${R * 0.99} 0 0 1 ${p(aB, R * 0.99)} L ${p(aB, R * 0.8)} A ${R * 0.8} ${R * 0.8} 0 0 0 ${p(aA, R * 0.8)} Z" fill="${CK.sec}" opacity="${f1(0.45 * f)}"/>`; }
      b += g(arrow2(830, 330, 1220, 330, C.ochre, 12), { o: prog(t, cueF(1, 0.5), 0.3) });
      b += lab(520, 250, 'はぐるまで ゆっくりに', prog(t, cueF(1, 0.25), 0.3), { size: 46, col: C.accent });
      b += tag(G2[0] - 40, G2[1] + 120, 470, 760, 'びょうしんの はぐるま', prog(t, cueF(1, 0.5), 0.3), { size: 40, col: '#c04a78' });
      b += lab(1500, 150, 'びょうしんが ひとめもり', prog(t, cueF(1, 0.7), 0.3), { size: 46, col: CK.sec });
      if (nP && t > c2 && t - last < 0.8) b += kachi(1500, 770, t - last - 0.3, 'カチッ！', { size: 64, life: 0.5 });
      out += g(b, { o: bO });
      out += kidShow('K', t, 1010, 846, { s: 0.7, start: cueE(2) - 0.5, n: 0, bubble: false });
      out += talkBubble('K', 990, 640, 1096, 736, 42);
    }
    return out + topBadge();
  },
});

// 7. はぐるまで ふんしんは 60ぶんの1、じしんは 12ぶんの1
SCENES.push({
  id: 'gears',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y = 440, R = 150;
    let out = paperBg();
    const sa = 60 * Math.max(0, t - c0), ma = sa / 60, ha = ma / 12;
    const dial = (deg, col, hcol, len, w) => gear(R, 50, deg * Math.PI / 180, col, { holes: 0, hub: false }) + `<circle r="${R * 0.84}" fill="${CK.face}" opacity="0.9"/>` +
      [...Array(12)].map((_, i) => `<line x1="0" y1="${-R * 0.78}" x2="0" y2="${-R * 0.68}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('') +
      `<line x1="0" y1="0" x2="0" y2="${-len}" stroke="${hcol}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${f1(deg)})"/><circle r="12" fill="${hcol}"/>`;
    const D = [[360, 'びょうしん', '60びょうで 1しゅう', CK.gS, CK.sec, sa, 112, 7], [960, 'ふんしん', '60ぷんで 1しゅう', CK.gM, C.ink, ma, 96, 11], [1560, 'じしん', '12じかんで 1しゅう', CK.gH, C.ink, ha, 70, 15]];
    D.forEach(([x, nm, per, col, hcol, deg, len, w], i) => {
      const st = c0 + 0.2 + i * 0.5;
      out += pop(dial(deg, col, hcol, len, w), t, st, x, Y);
      out += pop(badge(nm, { fill: mix(col, '#000000', 0.38), size: 44 }), t, st + 0.2, x, 208);
      out += g(ctext(x, 656, per, { size: 40, w: 900 }), { o: prog(t, cueF(0, 0.45) + i * 0.4, 0.3) });
    });
    out += lab(1620, 110, 'はやおくり ▶▶', prog(t, c0 + 0.5, 0.3), { size: 32, col: C.muted });
    // 60ぶんの1・12ぶんの1
    const o1 = prog(t, c1 + 0.2, 0.3), o2 = prog(t, c2 + 0.2, 0.3);
    out += g(arrow2(560, 400, 760, 400, C.ochre, 12) + ctext(660, 340, 'はやさは', { size: 34, w: 900, fill: C.muted }), { o: o1 }) + lab(660, 476, '60ぶんの1', prog(t, cueF(1, 0.5), 0.3), { size: 40, col: C.ochre });
    out += g(arrow2(1160, 400, 1360, 400, C.ochre, 12) + ctext(1260, 340, 'さらに', { size: 34, w: 900, fill: C.muted }), { o: o2 }) + lab(1260, 476, '12ぶんの1', prog(t, cueF(2, 0.55), 0.3), { size: 40, col: C.ochre });
    // みんな おなじ すいしょうの ふるえ
    const qO = prog(t, cueF(3, 0.3), 0.4);
    if (qO > 0) {
      let q = '';
      D.forEach(([x]) => { q += `<path d="M 960 742 Q ${(960 + x) / 2} 700 ${x} 690" fill="none" stroke="${CK.quartzD}" stroke-width="6" stroke-dasharray="4 13" stroke-linecap="round"/>`; });
      out += g(q, { o: qO });
      const s = 'みんな おなじ すいしょうの ふるえ', w = tw(s, 44, 900) + 150;
      out += pop(`<rect x="${-w / 2}" y="-42" width="${w}" height="84" rx="42" fill="#fff" stroke="${CK.quartzD}" stroke-width="5"/>` + g(fork(60, t * 40, 4, { w: 30 }), { x: -w / 2 + 50, y: 30 }) + ctext(36, 2, s, { size: 44, w: 900, fill: CK.quartzD }), t, cueF(3, 0.3), 960, 780);
    }
    return out + topBadge();
  },
});

// 8. こたえ と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['すいしょうの ふるえ', CK.quartzD], ['はんぶんを 15かい', C.ochre], ['モーターと はぐるま', C.redUi]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'びょうしんは カチッ？ なめらか？', C.ink, c1],
        [okIcon(), '1しゅうで、ふんしんは どれだけ すすむ？', C.ink, c2],
        [okIcon(), 'じしんは 15ふん あけて みくらべる', C.ink, c3],
        [warnIcon(0.5), 'とけいを はずす・でんちの ふたは おとなに', C.red, c4],
        [warnIcon(0.5), 'でんちは ぜったいに くちに いれない', C.red, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 106); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = CK.wall) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const x = t - c1, fr = x - Math.floor(x);
        let q = g(clockFace(160, { sec: 6 * tickEase(x), min: 50, hr: 305 }), { x: 0, y: -56 }) + (x > 0 ? kachi(190, -210, fr, 'カチッ', { size: 40, life: 0.5 }) : '');
        p += g(clip('lk1', q) + cap('カチッ？ なめらか？'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const sa = 360 * eio(mod((t - c2) / 4.2, 1));
        let q = g(clockFace(160, { sec: sa, min: 60, hr: 305, minCol: C.ochre }), { x: 0, y: -56 });
        q += `<path d="M 0 -56 m 0 -120 a 120 120 0 1 1 -0.1 0" fill="none" stroke="${CK.sec}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.6"/>`;
        q += g(`<circle r="40" fill="${C.ochre}"/>` + ctext(0, 3, '？', { size: 52, w: 900, fill: '#fff' }), { x: 196, y: -130, s: 1 + Math.sin(t * 5) * 0.06 });
        p += g(clip('lk2', q) + cap('ふんしんは どれだけ？', C.ochre), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const k = prog(t, cueF(3, 0.5), 0.3);
        let q = g(clockFace(94, { min: 0, hr: 90, hrCol: '#2f8a4a', nums: false }), { x: -140, y: -60 }) + ctext(-140, 98, 'いま', { size: 40, w: 900 });
        q += g(g(clockFace(94, { min: 90, hr: 97.5, hrCol: '#2f8a4a', nums: false }), { x: 140, y: -60 }) + ctext(140, 98, '15ふん あと', { size: 40, w: 900 }), { o: k });
        q += g(arrow2(-26, -60, 26, -60, C.ochre, 9), { o: k });
        p += g(clip('lk3', q, '#fffdf5') + cap('じしんを みくらべる', '#2f8a4a'), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        // とけいの うら（でんちの ふた）
        let q = `<circle cx="0" cy="-56" r="176" fill="${CK.rim}"/><circle cx="0" cy="-56" r="158" fill="#8a6a4c"/><rect x="-96" y="-30" width="192" height="100" rx="12" fill="#5b4433" stroke="#3f2f22" stroke-width="5"/><rect x="-22" y="52" width="44" height="14" rx="6" fill="#3f2f22"/><path d="M -16 -200 L 0 -222 L 16 -200" fill="none" stroke="#3f2f22" stroke-width="8" stroke-linecap="round"/>`;
        q += ctext(0, 20, 'でんちの ふた', { size: 28, w: 900, fill: '#f1e4d0' });
        q += g(warnIcon(1.5), { x: 170, y: -190, o: prog(t, c4 + 0.4, 0.25), s: lerp(1.4, 1, eo(prog(t, c4 + 0.4, 0.3))) });
        p += g(clip('lk4', q) + cap('おとなに まかせる', C.red), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        let q = g(battery(), { x: -20, y: -60, s: 1.5, r: -18 });
        q += g(batsu(74), { x: 150, y: -170, o: prog(t, c5 + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c5 + 0.4, 0.3))) });
        p += g(clip('lk5', q, '#fffdf5') + cap('くちに いれない', C.red), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = '「とけいの はりは どうして いつも おなじ はやさで すすむの？」へ';
    out += g(text(0, -10, 'くわしくは サイトの', { size: 30, w: 700, fill: '#d9e6dc' }) + text(0, 36, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 82, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
