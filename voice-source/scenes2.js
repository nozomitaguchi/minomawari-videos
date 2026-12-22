// みのまわり図鑑 動画「声は、体のどこから出ているの？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く。秒は cue() に合わせる（決め打ちにしない）。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;



// ---------- この動画の色と絵 ----------
// 色の約束：せいたい＝あかい ひだ、いきの とおりみち＝うすい ピンク、いき＝みずいろの つぶ、こえ＝オレンジの なみ
const VC = { skin: '#f6d6bd', skinD: '#e0b596', tube: '#fbe3e3', tubeD: '#e2a9a9', fold: '#e0564f', foldD: '#b83d3a', air: '#5aa9d6', voice: '#f08a24', lung: '#f4b6bd', lungD: '#dd8f99', box: '#f3c9a0', boxD: '#c99a66' };
// こえの なみ（(x,y) から dir の むきへ ひろがる こ）
function vwaves(x, y, t, { n = 3, dir = 0, col = VC.voice, s = 1, o = 1 } = {}) {
  if (o <= 0) return ''; let out = '';
  for (let i = 0; i < n; i++) { const ph = (t * 1.2 + i / n) % 1, r = (30 + ph * 110) * s; out += `<path d="M ${f1(Math.cos(-0.6) * r)} ${f1(Math.sin(-0.6) * r)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(Math.cos(0.6) * r)} ${f1(Math.sin(0.6) * r)}" fill="none" stroke="${col}" stroke-width="${f1(9 * s)}" stroke-linecap="round" opacity="${f2(Math.min(1, ph * 4, (1 - ph) * 2.5))}"/>`; }
  return `<g transform="translate(${x} ${y}) rotate(${dir})" opacity="${f2(o)}">${out}</g>`;
}
// ぶるぶるの しるし
const buzz = (x, y, t, o = 1, s = 1, col = VC.fold) => o <= 0 ? '' : g([-1, 1].map(sd => [0, 1].map(i => `<path d="M ${sd * (70 + i * 26)} -34 q ${sd * 14} 17 0 34 q ${sd * -14} 17 0 34" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" transform="translate(${f1(Math.sin(t * 30 + i) * 3)} 0)"/>`).join('')).join(''), { x, y, s, o });
// くち（原点は くちの まんなか）。v: 'あ','い','う','え','お','-'（とじる）
const MOUTH = { 'あ': [34, 34], 'い': [40, 12], 'う': [15, 15], 'え': [36, 22], 'お': [24, 32] };
function mouthPic(v, s = 1) {
  if (!MOUTH[v]) return `<path d="M ${-26 * s} 0 Q 0 ${16 * s} ${26 * s} 0" fill="none" stroke="#8a4a3a" stroke-width="${6 * s}" stroke-linecap="round"/>`;
  const [rx, ry] = MOUTH[v];
  return `<ellipse rx="${rx * s}" ry="${ry * s}" fill="#8f2f2a" stroke="#c9634e" stroke-width="${7 * s}"/><clipPath id="mp${v}"><ellipse rx="${rx * s}" ry="${ry * s}"/></clipPath><ellipse cx="0" cy="${ry * s * 0.85}" rx="${rx * s * 0.7}" ry="${ry * s * 0.55}" fill="#ee8f8a" clip-path="url(#mp${v})"/>`;
}
// むねから うえの ひと（まえむき、原点は のどの まんなか）。hair: 'kid' | 'dad' | 'mom'
function bust(t, { mouth = '-', hand = 0, shake = 0, hair = 'kid', box = 0, boxS = 1, shirt = '#6fa8d8', eyes = 'open' } = {}) {
  const hc = hair === 'dad' ? '#3a2a22' : hair === 'mom' ? '#5a3a28' : '#4b3226', sh = shake ? Math.sin(t * 40) * 2.5 * shake : 0;
  let o = `<path d="M -230 330 Q -230 130 -70 96 L 70 96 Q 230 130 230 330 Z" fill="${shirt}"/>`;
  o += `<rect x="${-56 + sh}" y="-70" width="112" height="190" rx="30" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/>`;
  if (box > 0) o += g(`<rect x="-34" y="-40" width="68" height="76" rx="18" fill="${VC.box}" stroke="${VC.boxD}" stroke-width="6"/><path d="M -22 0 L -4 0 M 22 0 L 4 0" stroke="${VC.fold}" stroke-width="9" stroke-linecap="round"/>`, { x: sh, y: 20, s: boxS, o: box });
  if (hair === 'mom') o += `<path d="M -176 -250 Q -200 -60 -150 20 L -110 -10 L -120 -240 Z M 176 -250 Q 200 -60 150 20 L 110 -10 L 120 -240 Z" fill="${hc}"/>`;
  o += `<ellipse cx="0" cy="-230" rx="160" ry="168" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/>`;
  o += hair === 'dad' ? `<path d="M -160 -250 Q -170 -410 0 -410 Q 170 -410 160 -250 Q 120 -330 0 -334 Q -120 -330 -160 -250 Z" fill="${hc}"/>`
    : `<path d="M -164 -230 Q -180 -420 0 -420 Q 180 -420 164 -230 Q 140 -330 40 -340 Q -60 -300 -164 -230 Z" fill="${hc}"/>`;
  [-1, 1].forEach(sd => { o += eyes === 'smile' ? `<path d="M ${sd * 62 - 16} -236 Q ${sd * 62} -256 ${sd * 62 + 16} -236" fill="none" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/>` : `<ellipse cx="${sd * 62}" cy="-240" rx="13" ry="17" fill="#3a2a22"/><circle cx="${sd * 62 + 4}" cy="-246" r="5" fill="#fff"/>`; o += `<circle cx="${sd * 98}" cy="-186" r="22" fill="#f2a99a" opacity="0.55"/>`; });
  if (hair === 'dad') o += `<path d="M -90 -280 q 28 -14 56 0 M 34 -280 q 28 -14 56 0" fill="none" stroke="${hc}" stroke-width="9" stroke-linecap="round"/>`;
  o += g(mouthPic(mouth, 1), { y: -150 });
  if (hand > 0) o += g(`<path d="M 210 330 Q 200 150 90 60" fill="none" stroke="${VC.skin}" stroke-width="62" stroke-linecap="round"/><path d="M 210 330 Q 200 150 90 60" fill="none" stroke="${VC.skinD}" stroke-width="5" opacity="0"/><rect x="-78" y="-22" width="170" height="88" rx="40" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/><path d="M -40 -20 v 30 M 0 -22 v 34 M 40 -20 v 30" stroke="${VC.skinD}" stroke-width="4" stroke-linecap="round"/>`, { x: sh, y: (1 - eo(hand)) * 300, o: Math.min(1, hand * 3) });
  return o;
}
// いきの とおりみちと せいたい（うえから いきが ぬける たての くだ。原点は まんなか）。out: でて くる 0〜1、vib: ふるえ 0〜1、thick: ふとさ
function foldPic(t, { out = 1, vib = 0, thick = 1, air = 1, id = 'f' } = {}) {
  const W = 130, H = 210, ext = lerp(20, W - 9, out) + (vib > 0 ? Math.sin(t * 34) * 7 * vib * out : 0), th = 30 * thick;
  let o = `<rect x="${-W}" y="${-H}" width="${W * 2}" height="${H * 2}" rx="46" fill="${VC.tube}" stroke="${VC.tubeD}" stroke-width="10"/>`;
  o += `<clipPath id="fc${id}"><rect x="${-W + 5}" y="${-H + 5}" width="${W * 2 - 10}" height="${H * 2 - 10}" rx="42"/></clipPath><g clip-path="url(#fc${id})">`;
  if (air > 0) for (let i = 0; i < 9; i++) { const ph = (t * 0.5 + rnd(i, 5)) % 1, gapW = Math.max(8, W - ext), x = (rnd(i, 1) - 0.5) * 2 * (W - 30), y = H - ph * H * 2, sq = clamp(1 - Math.abs(y) / 90), xx = lerp(x, clamp(x, -gapW + 6, gapW - 6), sq); o += `<circle cx="${f1(xx)}" cy="${f1(y)}" r="9" fill="${VC.air}" opacity="${f2(0.8 * air)}"/>`; }
  [-1, 1].forEach(sd => { o += `<path d="M ${sd * W} ${-th - 26} Q ${sd * (W - ext * 0.5)} ${-th - 6} ${sd * (W - ext)} ${-th * 0.2} Q ${sd * (W - ext - 3)} ${th * 0.5} ${sd * (W - ext * 0.9)} ${th} Q ${sd * (W - ext * 0.4)} ${th + 10} ${sd * W} ${th + 24} Z" fill="${VC.fold}" stroke="${VC.foldD}" stroke-width="5" stroke-linejoin="round"/>`; });
  return o + `</g>`;
}
// わゴム（ゆびに かけて はじく。原点は まんなか）。th: ふとさ、amp: ゆれ、sp: はやさ
function bandPic(t, th, amp, sp, col = '#d98a5a') {
  const L = 230, y = Math.sin(t * sp) * amp;
  let o = `<path d="M ${-L} -16 Q 0 ${f1(-16 + y)} ${L} -16 M ${-L} 16 Q 0 ${f1(16 + y)} ${L} 16" fill="none" stroke="${col}" stroke-width="${th}" stroke-linecap="round"/>`;
  [-1, 1].forEach(sd => { o += `<rect x="${sd * L - 24}" y="-86" width="48" height="172" rx="24" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/>`; });
  return o;
}
const note = (x, y, s = 1, col = C.ink) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-10" cy="22" rx="17" ry="12" fill="${col}" transform="rotate(-20 -10 22)"/><rect x="2" y="-40" width="6" height="62" fill="${col}"/><path d="M 5 -40 q 26 6 22 34 q -6 -18 -22 -18 Z" fill="${col}"/></g>`;
// よこがおの くび（みぎむき。原点は のどぼとけの あたり）。bump: のどぼとけ 0〜1
function profilePic(t, { bump = 0, hair = 'dad' } = {}) {
  const b = bump * 34;
  let o = `<path d="M -150 330 Q -160 180 -110 120 L -110 -80 L 40 -80 L 46 -30 Q ${46 + b * 2} 0 46 ${40 + b * 0.6} L 56 120 Q 150 150 170 330 Z" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="M -170 330 Q -170 170 -100 130 L 60 124 Q 180 160 190 330 Z" fill="#6fa8d8"/>`;
  o += `<path d="M -150 -250 Q -150 -420 10 -420 Q 150 -420 150 -280 L 190 -210 L 150 -196 L 150 -150 Q 140 -84 60 -80 L -80 -70 Q -150 -110 -150 -250 Z" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="M -156 -230 Q -170 -430 10 -436 Q 130 -436 152 -330 Q 60 -370 -40 -330 Q -60 -260 -110 -240 Q -110 -180 -150 -150 Z" fill="#3a2a22"/>`;
  o += `<ellipse cx="86" cy="-268" rx="11" ry="15" fill="#3a2a22"/><path d="M 104 -150 q 26 4 44 -6" fill="none" stroke="#8a4a3a" stroke-width="6" stroke-linecap="round"/><ellipse cx="-70" cy="-240" rx="22" ry="32" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/>`;
  return o;
}
const OPTS = [['①', 'おなかの なか'], ['②', 'くちびる'], ['③', 'のどの なかに ある、ふるえる まく']];
const roomBg = (c = '#eef3ea') => `<rect width="1920" height="1080" fill="${c}"/><rect y="880" width="1920" height="200" fill="#e0d2b4"/><rect y="880" width="1920" height="10" fill="#cfbe98"/>`;

// 1. つかみ：のどに てを あてて「あー」
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), BX = 1040, BY = 650, sing = cueF(0, 0.5);
    let out = roomBg();
    const on = t > sing ? 1 : 0;
    out += g(bust(t, { mouth: on ? 'あ' : '-', hand: prog(t, c0 + 0.3, 0.8), shake: on, shirt: '#e98f6f' }), { x: BX, y: BY, s: 1.0, o: prog(t, 0.2, 0.3) });
    out += `<rect y="940" width="1920" height="140" fill="#d3c29c"/><rect y="940" width="1920" height="8" fill="#bfae86"/>`;  // てまえの だい（からだの したの きれめを かくす）
    out += vwaves(BX + 60, BY - 150, t, { o: on * prog(t, sing, 0.3), s: 1.2, dir: -10 });
    out += burst(BX + 400, BY - 260, 'あー', t, sing, { col: VC.voice, size: 80, end: c3 + 0.2 });
    out += buzz(BX, BY + 20, t, prog(t, c1 + 0.2, 0.3) * on, 1.3);
    out += lab(BX, 140, 'のどに てを あてて、こえを だす', win(t, c0 + 0.5, c1 + 0.2, 0.3), { col: C.accent, size: 46 });
    out += lab(BX, 140, 'のどが ぶるぶる ふるえる', win(t, c1 + 0.5, c3 + 0.2, 0.3), { col: C.redUi, size: 48 });
    out += lab(BX, 140, 'こえは どこで うまれるの？', prog(t, c3 + 0.5, 0.3), { col: C.redUi, size: 48 });
    out += pop(bigQ(150), t, c3 + 0.9, 520, 400);
    out += kidShow('S', t, 420, 850, { s: 0.55, start: c1 + 0.4, n: 0, look: [7, -5], side: 'right' });
    out += topBadge();
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#fdeee0"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`<tspan fill="${VC.voice}">こえ</tspan>は、からだの`, 320, tt0 + 0.6);
      out += T1(`<tspan fill="${C.red}">どこ</tspan>から でるの？`, 475, tt0 + 1.1);
      out += pop(g(foldPic(t, { out: 1, vib: 1, id: 'tt' }), { s: 0.62 }) + vwaves(110, 0, t, { s: 0.9 }), t, tt0 + 1.6, 930, 730);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'こえは どこで うまれる？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 68, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<clipPath id="gq"><circle r="150"/></clipPath><circle r="150" fill="#fdeee0"/><g clip-path="url(#gq)">` + g(bust(t, { mouth: 'あ', shirt: '#e98f6f' }), { y: 90, s: 0.5 }) + `</g>` + vwaves(40, 14, t, { s: 0.5 }), t, cue(0) + 0.5, 1680, 380);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('B', t, 1790, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. はいからの いきが せいたいを ふるわせる。かみが おとで ふるえるのに にて いる
SCENES.push({
  id: 'breath',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), PX = 470, PY = 500, ZX = 1340, ZY = 450, ZR = 280;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const voice = prog(t, c1 + 0.8, 0.4);
      // からだ（まえむき）と はい・くだ
      let a = g(bust(t, { mouth: voice > 0.5 ? 'あ' : '-', shirt: '#f1e4d2', box: 1, boxS: 1.1 }), { x: PX, y: PY, s: 0.9 });
      a += `<path d="M ${PX} ${PY + 60} L ${PX} ${PY + 200}" stroke="${VC.tubeD}" stroke-width="30" stroke-linecap="round"/><path d="M ${PX} ${PY + 60} L ${PX} ${PY + 200}" stroke="${VC.tube}" stroke-width="18" stroke-linecap="round"/>`;
      [-1, 1].forEach(sd => { a += `<path d="M ${PX + sd * 20} ${PY + 190} Q ${PX + sd * 150} ${PY + 150} ${PX + sd * 170} ${PY + 290} Q ${PX + sd * 170} ${PY + 330} ${PX + sd * 30} ${PY + 330} Z" fill="${VC.lung}" stroke="${VC.lungD}" stroke-width="6" stroke-linejoin="round"/>`; });
      // いき（うえへ）
      const ao = prog(t, c1 + 0.2, 0.4);
      for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i / 5) % 1; a += `<circle cx="${PX}" cy="${f1(PY + 200 - ph * 150)}" r="8" fill="${VC.air}" opacity="${f2(ao * Math.min(1, ph * 5, (1 - ph) * 5))}"/>`; }
      a += vwaves(PX + 40, PY - 136, t, { o: voice, s: 1.0 });
      a += tag(PX + 120, PY + 290, PX + 300, PY + 300, 'はい', prog(t, c1 + 0.2, 0.3), { size: 42, col: '#c06a78' });
      a += tag(PX - 14, PY + 130, PX - 250, PY + 130, 'いき', prog(t, c1 + 0.5, 0.3), { size: 42, col: '#3f86b0' });
      // かくだい
      const zo = prog(t, c0 + 0.5, 0.5);
      a += g(`<path d="M ${PX + 40} ${PY - 5} L ${ZX - ZR + 40} ${ZY - 170} M ${PX + 40} ${PY + 60} L ${ZX - ZR + 40} ${ZY + 170}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>`, { o: zo });
      a += g(`<circle r="${ZR}" fill="#fffaf0" stroke="${C.ink}" stroke-width="10"/>` + g(foldPic(t, { out: 1, vib: voice, air: ao, id: 'br' }), { s: 0.95 }), { x: ZX, y: ZY, o: zo, s: lerp(0.9, 1, eo(zo)) });
      a += buzz(ZX, ZY, t, voice, 1.5);
      a += tag(ZX - 60, ZY, ZX - 390, 190, 'せいたい', prog(t, cueF(0, 0.4), 0.3), { size: 50, col: VC.foldD });
      a += g(ctext(ZX - 390, 118, 'まくのような もの', { size: 34, w: 700, fill: C.muted }), { o: prog(t, cueF(0, 0.6), 0.3) });
      a += pop(badge('いきが せいたいを ふるわせる → こえ', { fill: VC.voice, size: 44 }), t, cueF(1, 0.5), 1340, 800);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = '';
      const fO = 1 - prog(t, c3 - 0.4, 0.4);
      if (fO > 0) {
        let p = g(bust(t, { mouth: 'あ', shirt: '#e98f6f' }), { x: 480, y: 560, s: 0.85 });
        p += vwaves(540, 430, t, { s: 1.3 });
        const wob = Math.sin(t * 30) * 4;
        p += g(`<rect x="-14" y="-170" width="28" height="340" rx="6" fill="#fff" stroke="#b9b3a3" stroke-width="5"/>`, { x: 800, y: 430, r: wob });
        p += buzz(800, 400, t, 1, 1.0, '#b98a00');
        p += tag(800, 290, 930, 200, 'かみ', 1, { size: 44, col: '#8a7440' });
        p += text(1060, 450, 'にて いる', { size: 54, w: 900, fill: C.ochre });
        p += g(foldPic(t, { out: 1, vib: 1, id: 'b2' }), { x: 1440, y: 450, s: 0.85 }) + buzz(1440, 450, t, 1, 1.3);
        p += lab(1440, 190, 'せいたい', 1, { size: 46, col: VC.foldD });
        p += pop(badge('おとで かみが ふるえる', { fill: C.ochre, size: 42 }), t, c2 + 0.6, 640, 800);
        b += g(p, { o: fO });
      }
      const gO = prog(t, c3 - 0.1, 0.4);
      if (gO > 0) {
        let p = g(bust(t, { mouth: 'あ', hand: 1, shake: 1, shirt: '#e98f6f' }), { x: 620, y: 520, s: 0.9 });
        p += buzz(620, 540, t, 1, 1.2) + vwaves(680, 380, t, { s: 1.1, dir: -10 });
        p += g(foldPic(t, { out: 1, vib: 1, id: 'b3' }), { x: 1340, y: 440, s: 0.85 }) + buzz(1340, 440, t, 1, 1.3);
        p += pop(badge('せいたいの ふるえが、のどに つたわる', { fill: C.redUi, size: 44 }), t, c3 + 0.5, 1330, 800);
        b += g(p, { o: gO });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. ふだんは かくれて いる。こえを だす ときだけ でて くる
SCENES.push({
  id: 'hide',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const pn = (title, col, pic, extra = '') => card(680, 580) + g(badge(title, { fill: col, size: 44 }), { y: -232 }) + g(pic, { y: 30, s: 0.95 }) + extra;
    out += pop(pn('いきを する とき', C.blueUi, foldPic(t, { out: 0, id: 'h1' })), t, c0 + 0.2, 430, 470);
    out += tag(430 - 108, 500, 300, 805, 'せいたいは かくれて いる', prog(t, cueF(0, 0.5), 0.3), { size: 36, col: VC.foldD });
    out += pop(badge('こえは でない', { fill: '#69685f', size: 42 }), t, c1 + 0.6, 750, 805);
    const k = eio(prog(t, c2 + 0.4, 1.2));
    out += pop(pn('こえを だす とき', C.redUi, foldPic(t, { out: k, vib: prog(t, c2 + 1.6, 0.3), id: 'h2' }), vwaves(250, -30, t, { o: prog(t, c2 + 1.6, 0.3), s: 0.8 })), t, c2 - 0.2, 1490, 470);
    out += pop(badge('とおりみちに でて くる', { fill: VC.foldD, size: 42 }), t, c2 + 1.0, 1490, 800);
    out += kidShow('K', t, 1040, 850, { s: 0.66, start: c3 - 0.3, n: 0, bubble: false });
    out += talkBubble('K', 1050, 600, 1105, 728, 40);
    return out;
  },
});

// 5. くちと したの かたちで「あいうえお」
SCENES.push({
  id: 'aiueo',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="#fdeee0"/>` + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = g(foldPic(t, { out: 1, vib: 1, id: 'a1' }), { x: 620, y: 470, s: 0.9 }) + buzz(620, 470, t, 1, 1.4);
      a += lab(620, 190, 'せいたいの おとだけ', prog(t, c0 + 0.3, 0.3), { size: 46, col: VC.foldD });
      let wv = ''; for (let i = 0; i <= 60; i++) wv += (i ? ' L ' : 'M ') + (i * 8) + ' ' + f1(Math.sin(i * 0.7 - t * 8) * 26);
      a += g(`<path d="${wv}" fill="none" stroke="${VC.voice}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 880, y: 470, o: prog(t, c0 + 0.6, 0.3) });
      a += pop(g(text(0, 0, 'ブー', { size: 80, w: 900, fill: VC.voice }), {}), t, c0 + 0.9, 1560, 470);
      a += pop(badge('ことばに ならない', { fill: '#69685f', size: 46 }), t, cueF(0, 0.55), 1100, 780);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      const VS = ['あ', 'い', 'う', 'え', 'お'];
      let b = lab(960, 170, 'くちと したの かたちを かえる', 1, { size: 46, col: C.accent });
      const cur = t >= c2 ? -1 : Math.floor(clamp((t - cueF(1, 0.42)) / ((cueE(1) - cueF(1, 0.42)) * 0.78)) * 5);
      VS.forEach((v, i) => {
        const st = cueF(1, 0.42 + i * 0.09), on = cur === i && t > cueF(1, 0.42);
        b += pop(card(280, 400) + (on ? `<rect x="-146" y="-206" width="292" height="412" rx="30" fill="none" stroke="${C.ochre}" stroke-width="9"/>` : '') +
          `<ellipse cx="0" cy="-60" rx="104" ry="96" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/>` + g(mouthPic(v, 1.25), { y: -50 }) + ctext(0, 118, v, { size: 96, w: 900, fill: on ? C.red : C.ink }), t, st, 320 + i * 320, 480);
      });
      b += pop(badge('これで ことばに なる', { fill: C.accent, size: 48 }), t, c2 + 0.3, 960, 790);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. せいたいは わゴム。ふといと ひくい おと
SCENES.push({
  id: 'rubber',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = g(bust(t, { mouth: 'あ', shirt: '#e98f6f' }), { x: 560, y: 600, s: 0.62 }) + g(bust(t, { mouth: 'お', hair: 'dad', shirt: '#5f86a8' }), { x: 1300, y: 545, s: 0.85 });
      a += vwaves(600, 508, t, { s: 0.7, dir: -20 }) + vwaves(1354, 417, t, { s: 1.0, dir: -20, col: '#8a5cc0' });
      a += pop(note(0, 0, 1.4, VC.voice) + ctext(0, 90, 'たかい', { size: 44, w: 900, fill: VC.voice }), t, c0 + 0.5, 800, 300);
      a += pop(note(0, 0, 1.8, '#8a5cc0') + ctext(0, 110, 'ひくい', { size: 48, w: 900, fill: '#8a5cc0' }), t, c0 + 0.9, 1640, 250);
      a += lab(1100, 128, 'おとうさんの こえは、どうして ひくい？', prog(t, c0 + 0.3, 0.3), { size: 44, col: C.redUi });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      let b = lab(960, 150, 'せいたいは、わゴムの ような もの', 1, { size: 46, col: C.accent });
      const pl = t > c2 ? 1 : 0.25, fo = prog(t, c3 + 0.2, 0.4);
      const cd = (th, amp, sp, lbl, col, thick, id, big) => card(800, 560) + g(bandPic(t, th, amp * pl, sp), { y: -150 }) +
        g(note(0, 0, big ? 1.5 : 1.1, col), { x: 310, y: -230, o: prog(t, c2 + 0.4, 0.3) }) +
        g(foldPic(t, { out: 1, vib: 1, thick, id }), { x: -190, y: 120, s: 0.6, o: fo }) + g(ctext(130, 90, lbl[0], { size: 44, w: 900, fill: col }) + ctext(130, 150, lbl[1], { size: 44, w: 900, fill: col }), { o: prog(t, c2 + 0.6, 0.3) });
      b += pop(cd(7, 14, 52, ['ほそい わゴム', 'たかい おと'], VC.voice, 0.6, 'r1', false), t, c1 + 0.1, 500, 480);
      b += pop(cd(22, 30, 17, ['ふとい わゴム', 'ひくくて ふかい おと'], '#8a5cc0', 1.5, 'r2', true), t, c1 + 0.4, 1420, 480);
      b += pop(badge('せいたいも おなじ。ふとく おおきく なると、こえが ひくく なる', { fill: C.blueUi, size: 40 }), t, c3 + 0.6, 960, 814);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. せいたいの ながさ：8さいは 5ミリ、おとなの おとこ 12ミリ、おんな 9ミリ
SCENES.push({
  id: 'length',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), U = 50, X0 = 880;
    let out = paperBg() + topBadge();
    out += lab(960, 150, 'せいたいの ながさ', prog(t, c0 + 0.3, 0.3), { size: 50, col: VC.foldD });
    const row = (y, who, mm, st, col) => {
      const k = eo(prog(t, st, 0.8)), o = prog(t, st - 0.1, 0.3);
      return g(text(X0 - 40, y, who, { size: fit(who, 780, 46, 900), w: 900, anchor: 'end' }) + `<rect x="${X0}" y="${y - 34}" width="${f1(mm * U * k)}" height="68" rx="22" fill="${col}" stroke="${VC.foldD}" stroke-width="5"/>` +
        g(text(X0 + mm * U + 30, y + 2, `やく ${mm}ミリ`, { size: 54, w: 900, fill: VC.foldD, anchor: 'start' }), { o: prog(t, st + 0.6, 0.3) }), { o });
    };
    out += row(330, '8さいの おとこの こ・おんなの こ', 5, c1 + 0.3, '#ee8f8a');
    out += row(520, 'おとなの おんなの ひと', 9, cueF(2, 0.5), VC.fold);
    out += row(690, 'おとなの おとこの ひと', 12, cueF(2, 0.15), VC.fold);
    return out;
  },
});

// 8. こえがわりと のどぼとけ
SCENES.push({
  id: 'change',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), LX = 470, LY = 540;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    // ひだり：まえむき（はこが おおきく なる）→ よこがお（のどぼとけ）
    const fO = 1 - prog(t, c4 - 0.5, 0.4), grow = eio(prog(t, c0 + 0.6, 2.4));
    if (fO > 0) {
      let a = g(bust(t, { mouth: '-', shirt: '#5f86a8', box: 1, boxS: lerp(0.8, 1.45, grow) }), { x: LX, y: LY, s: 0.95 });
      a += tag(LX + 44, LY + 20, LX + 250, LY + 180, 'のどの はこ', prog(t, c0 + 0.4, 0.3), { size: 44, col: '#a8743a' });
      a += pop(badge('おおきく あつく なる', { fill: '#a8743a', size: 42 }), t, cueF(0, 0.5), LX, 832, { end: c1 + 0.2 });
      out += g(a, { o: fO });
    }
    const pO = prog(t, c4 - 0.2, 0.4) * (1 - prog(t, c5 - 0.4, 0.4));
    if (pO > 0) {
      const bp = eio(prog(t, c4 + 0.5, 1.6));
      let a = g(profilePic(t, { bump: bp }), { x: LX, y: LY + 10, s: 0.95 });
      a += tag(LX + 62, LY + 18, LX + 330, LY + 18, 'のどぼとけ', prog(t, cueF(4, 0.6), 0.3), { size: 50, col: C.red });
      a += g(`<circle cx="${LX + 58}" cy="${LY + 18}" r="${f1(46 + Math.sin(t * 5) * 4)}" fill="none" stroke="${C.red}" stroke-width="8"/>`, { o: prog(t, cueF(4, 0.6), 0.3) });
      a += pop(badge('おおきく なった のどの はこが、まえに つきでた ところ', { fill: C.redUi, size: 40 }), t, cueF(4, 0.3), 960, 800);
      out += g(a, { o: pO });
    }
    // みぎ：おとこの こ
    const rO = 1 - prog(t, c4 - 0.5, 0.4);
    if (rO > 0) {
      let r = pop(card(900, 200) + g(badge('おとこの こ', { fill: C.blueUi, size: 38 }), { x: -300, y: -100 }) + ctext(0, -8, '11さい 〜 14さいはん ごろ', { size: 60, w: 900, fill: C.blueUi }) + ctext(0, 58, 'こえが かわりはじめる', { size: 40, w: 900 }), t, cueF(1, 0.35), 1360, 280);
      // ひっくりかえる こえ
      let wv = ''; for (let i = 0; i <= 80; i++) { const x = i * 9, flip = (Math.floor((x + t * 120) / 180) % 3 === 2); wv += (i ? ' L ' : 'M ') + x + ' ' + f1(Math.sin(i * (flip ? 1.5 : 0.5) - t * 6) * (flip ? 14 : 30) - (flip ? 34 : 0)); }
      r += pop(card(900, 200) + g(`<path d="${wv}" fill="none" stroke="${VC.voice}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: -360, y: -22 }) + ctext(0, 64, 'すうかげつは、こえが ひっくりかえる ことも', { size: 36, w: 900 }), t, c2 + 0.3, 1360, 510);
      r += pop(card(900, 170) + g(note(0, 0, 1.1, VC.voice), { x: -330, y: -10 }) + g(note(0, 0, 1.5, '#8a5cc0'), { x: -230, y: 20 }) + text(-150, -22, 'おんなの ひとより', { size: 38, w: 900, anchor: 'start' }) + text(-150, 34, 'およそ 1オクターブ ひくい', { size: 42, w: 900, anchor: 'start', fill: '#8a5cc0' }), t, c3 + 0.3, 1360, 720);
      out += g(r, { o: rO });
    }
    // おんなの こ
    const gO = prog(t, c5 - 0.1, 0.4);
    if (gO > 0) {
      let a = g(bust(t, { mouth: '-', hair: 'mom', shirt: '#e98f6f', eyes: 'smile' }), { x: 520, y: 520, s: 0.95 });
      a += pop(card(900, 300) + g(badge('おんなの こ', { fill: C.redUi, size: 40 }), { y: -150 }) + ctext(0, -40, 'こえは すこし ひくく なる', { size: 52, w: 900 }) + ctext(0, 50, 'ちがいは、ほとんど わからないくらい', { size: 40, w: 900, fill: C.muted }), t, c5 + 0.4, 1320, 460);
      a += pop(badge('のどぼとけは、ふつう めだたない', { fill: '#69685f', size: 40 }), t, cueF(5, 0.55), 1320, 720);
      out += g(a, { o: gO });
    }
    return out;
  },
});

// 9. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[2][1], CX = 960, CY = 420, NX = -520;
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 980, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['いきで せいたいが ふるえる', VC.foldD], ['くちと したで ことばに', C.accent], ['ふといと ひくい こえ', '#8a5cc0']], t, 960, 660, { size: 36, start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const ic = m => `<clipPath id="li${m}"><circle r="50"/></clipPath><circle r="50" fill="#fdeee0"/><g clip-path="url(#li${m})">` + g(bust(t, { mouth: m === 'a' ? 'あ' : '-', hand: 1, shirt: m === 'a' ? '#e98f6f' : '#5f86a8', hair: m === 'a' ? 'kid' : 'dad' }), { y: 24, s: 0.2 }) + `</g>`;
      const items = [
        [ic('a'), 'のどに てを あてて、こえを だす ときと', C.ink, c1, 'だまって いきを する ときを くらべる'],
        [ic('d'), 'かぞくの のどにも そっと さわらせて もらい、', C.ink, c3, 'のどぼとけの でかたを くらべる'],
        [warnIcon(0.9), 'つよく おさない', C.red, c4, ''],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1000, 50, 900)));
      items.forEach(([icn, s, col, st, sub], i) => {
        b += pop(icn + text(110, sub ? -26 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 34, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, 345 + i * 150);
      });
      const on = Math.floor((t - c1) / 2.2) % 2 === 0;
      b += pop(`<clipPath id="lk"><circle r="170"/></clipPath><circle r="170" fill="#fdeee0"/><g clip-path="url(#lk)">` + g(bust(t, { mouth: on ? 'あ' : '-', hand: 1, shake: on ? 1 : 0, shirt: '#e98f6f' }), { y: 90, s: 0.6 }) + `</g>` + (on ? buzz(0, 100, t, 1, 0.8) : ''), t, c1 + 0.4, 1620, 330);
      b += kidShow('B', t, 1720, 848, { s: 0.5, start: c1 + 1.0, n: 0, side: 'left' });
      out += g(b, { o: bO });
    }
    return out;
  },
});
// おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「こえは どこから でるの？」へ';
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
