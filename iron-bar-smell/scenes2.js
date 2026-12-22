// ---------- てつの におい の道具 ----------
const SKIN = '#f6d6bd', SKIN_DK = '#d9a688', HAIR = '#3a2a22';
const IB = {
  sky: '#cfe9f7', ground: '#bfdc9a', groundDk: '#9cc474', room: '#fbefd9',
  iron: '#96a1ad', ironDk: '#5d6873', ironLt: '#cdd5dc', sweat: '#8ccdf2', sweatDk: '#3b8fc4',
  ion: '#5b6883', ionDk: '#2f3848', ion3: '#c98a4a', ion3Dk: '#8a5a22', oil: '#ffd95e', oilDk: '#c99a1b', oil2: '#f08a3c', oil2Dk: '#b3561a',
  smell: '#9a6cc9', blood: '#d9463e', bloodDk: '#9c2a25', copper: '#c47a4a', copperDk: '#8a4f2a', brass: '#dcb84e', brassDk: '#9c7c22',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const roomBg = () => `<rect width="1920" height="1080" fill="${IB.room}"/>`;
const sparkle = (x, y, s, o = 1, col = C.yellow) => g(`<path d="M 0 -30 Q 4 -4 30 0 Q 4 4 0 30 Q -4 4 -30 0 Q -4 -4 0 -30 Z" fill="${col}"/>`, { x, y, s, o });
// においの線（下 x,y から 上へ len。ゆらゆら）
function smellLine(x, y, len, t, o = 1, col = IB.smell, ph = 0, w = 9) {
  if (o <= 0.01) return '';
  let d = `M ${F1(x)} ${F1(y)}`;
  for (let j = 1; j <= 10; j++) d += ` L ${F1(x + Math.sin(j * 0.9 + t * 3 + ph) * 16 * Math.min(1, j / 3))} ${F1(y - len * j / 10)}`;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${F1(o)}"/>`;
}
const smells = (x, y, len, t, o = 1, col = IB.smell, n = 3, gap = 46) => Array.from({ length: n }, (_, i) => smellLine(x + (i - (n - 1) / 2) * gap, y, len * (0.8 + 0.2 * ((i * 7) % 3) / 2), t, o, col, i * 1.7)).join('');
// ひらいた 手（てのひらの まん中が 0,0。ゆびは 上）
function palm(s = 1) {
  const st = `stroke="${SKIN_DK}" stroke-width="6"`;
  let b = `<rect x="-130" y="-10" width="56" height="130" rx="28" fill="${SKIN}" ${st} transform="rotate(-38 -102 110)"/>`;
  [[-70, 150], [-24, 178], [22, 168], [68, 132]].forEach(([x, h]) => { b += `<rect x="${x - 20}" y="${-60 - h}" width="40" height="${h + 50}" rx="20" fill="${SKIN}" ${st}/>`; });
  b += `<rect x="-94" y="-84" width="188" height="206" rx="62" fill="${SKIN}" ${st}/><rect x="-86" y="-92" width="172" height="60" rx="20" fill="${SKIN}"/>`;
  b += `<path d="M -58 -6 Q -6 -34 54 -14 M -62 36 Q -4 22 46 50" fill="none" stroke="${SKIN_DK}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  return g(b, { s });
}
// 鉄の ぼう（よこ）
const ironBar = (x1, x2, y, th = 40) => `<rect x="${x1}" y="${y - th / 2}" width="${x2 - x1}" height="${th}" rx="${th / 2}" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="5"/><rect x="${x1 + th * 0.4}" y="${y - th * 0.3}" width="${x2 - x1 - th * 0.8}" height="${th * 0.18}" rx="${th * 0.09}" fill="${IB.ironLt}"/>`;
// ぼうを にぎる 手（ぼうの まん中が 0,0）
const fist = (s = 1) => g(`<rect x="-62" y="-52" width="124" height="112" rx="44" fill="${SKIN}" stroke="${SKIN_DK}" stroke-width="6"/>` +
  [-30, 0, 30].map(x => `<path d="M ${x} -46 L ${x} 6" stroke="${SKIN_DK}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`).join('') +
  `<rect x="-74" y="10" width="60" height="44" rx="22" fill="${SKIN}" stroke="${SKIN_DK}" stroke-width="6"/>`, { s });
// 子どもの顔（正面）
function kidFace(t, { eyes = 'open', mouth = 'smile' } = {}) {
  const blink = eyes === 'closed' || (t % 3.4) > 3.25;
  let b = `<circle cx="-150" cy="14" r="24" fill="${SKIN}"/><circle cx="150" cy="14" r="24" fill="${SKIN}"/><circle r="150" fill="${SKIN}"/>`;
  b += `<path d="M -151 6 Q -170 -170 0 -172 Q 170 -170 151 6 Q 120 -92 0 -98 Q -120 -92 -151 6 Z" fill="${HAIR}"/>`;
  b += eyes === 'happy' ? `<path d="M -70 -4 Q -54 -22 -38 -4 M 38 -4 Q 54 -22 70 -4" fill="none" stroke="${CH.line}" stroke-width="8" stroke-linecap="round"/>`
    : `<ellipse cx="-54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/><ellipse cx="54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/>`;
  b += `<circle cx="-90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/><circle cx="90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/>`;
  b += `<ellipse cx="0" cy="36" rx="14" ry="9" fill="#eab59f"/>`;
  b += mouth === 'o' ? `<ellipse cx="0" cy="98" rx="22" ry="24" fill="#8a3b33"/>`
    : mouth === 'flat' ? `<path d="M -20 100 L 20 100" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M -26 92 Q 0 114 26 92" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  return b;
}
// 小さな顔（いろいろな 人）
const miniFace = (hair, i = 0, mouth = 'smile') => `<circle r="46" fill="${SKIN}"/><path d="M -47 4 Q -54 -54 0 -54 Q 54 -54 47 4 Q ${i % 2 ? 30 : 10} -28 -47 4 Z" fill="${hair}"/>` +
  `<circle cx="-16" cy="4" r="5" fill="${C.ink}"/><circle cx="16" cy="4" r="5" fill="${C.ink}"/>` +
  (mouth === 'o' ? `<ellipse cx="0" cy="24" rx="7" ry="8" fill="#8a3b33"/>` : `<path d="M -10 20 Q 0 30 10 20" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`);
// あせの しずく
const drop = (x, y, s = 1, col = IB.sweat, dk = IB.sweatDk, o = 1) => g(`<path d="M 0 -34 Q 26 2 26 14 A 26 26 0 1 1 -26 14 Q -26 2 0 -34 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-9" cy="12" rx="6" ry="10" fill="#fff" opacity="0.7"/>`, { x, y, s, o });
// 鉄の つぶ
function ion(x, y, r = 12, o = 1, col = IB.ion, dk = IB.ionDk) { return o <= 0.01 ? '' : `<g opacity="${F1(o)}"><circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${col}" stroke="${dk}" stroke-width="${F1(Math.max(2, r * 0.2))}"/><circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.3)}" r="${F1(r * 0.25)}" fill="#fff" opacity="0.8"/></g>`; }
// あぶら（k=0 ふつう → 1 かわった あぶら）
function oilBlob(x, y, r, k = 0, o = 1) { return o <= 0.01 ? '' : `<g opacity="${F1(o)}"><ellipse cx="${F1(x)}" cy="${F1(y)}" rx="${F1(r * 1.25)}" ry="${F1(r)}" fill="${mix(IB.oil, IB.oil2, k)}" stroke="${mix(IB.oilDk, IB.oil2Dk, k)}" stroke-width="5"/><ellipse cx="${F1(x - r * 0.4)}" cy="${F1(y - r * 0.35)}" rx="${F1(r * 0.3)}" ry="${F1(r * 0.18)}" fill="#fff" opacity="0.7"/></g>`; }
// キノコ・ナット・かぎ・硬貨・血の しずく
const mushroom = (s = 1) => g(`<rect x="-20" y="-6" width="40" height="62" rx="16" fill="#f6ecd6" stroke="#b9a57e" stroke-width="5"/><path d="M -66 0 Q -62 -70 0 -72 Q 62 -70 66 0 Q 0 16 -66 0 Z" fill="#b5653f" stroke="#7c3f22" stroke-width="5" stroke-linejoin="round"/><circle cx="-26" cy="-30" r="9" fill="#f6ecd6"/><circle cx="18" cy="-44" r="8" fill="#f6ecd6"/><circle cx="34" cy="-18" r="6" fill="#f6ecd6"/>`, { s });
const nut = (s = 1) => { let p = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; p += `${k ? 'L' : 'M'} ${F1(Math.cos(a) * 58)} ${F1(Math.sin(a) * 58)} `; } return g(`<path d="${p}Z" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="6" stroke-linejoin="round"/><circle r="24" fill="${IB.room}" stroke="${IB.ironDk}" stroke-width="6"/><path d="M -34 -34 L -14 -44" stroke="${IB.ironLt}" stroke-width="8" stroke-linecap="round"/>`, { s }); };
const keyIcon = (s = 1) => g(`<rect x="30" y="-13" width="170" height="26" rx="8" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="6"/><path d="M 130 13 L 130 40 L 150 40 L 150 13 M 168 13 L 168 34 L 186 34 L 186 13" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="6" stroke-linejoin="round"/><circle r="56" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="6"/><circle cx="-14" r="18" fill="${IB.room}" stroke="${IB.ironDk}" stroke-width="6"/>`, { s });
const coin10 = (s = 1) => g(`<circle r="80" fill="${IB.copper}" stroke="${IB.copperDk}" stroke-width="7"/><circle r="64" fill="none" stroke="${IB.copperDk}" stroke-width="4" opacity="0.6"/>` + text(0, 4, '10', { size: 72, w: 900, fill: '#6b3a1c', ls: 0 }), { s });
const coin5 = (s = 1) => g(`<circle r="76" fill="${IB.brass}" stroke="${IB.brassDk}" stroke-width="7"/><circle r="58" fill="none" stroke="${IB.brassDk}" stroke-width="4" opacity="0.6"/><circle r="17" fill="${IB.room}" stroke="${IB.brassDk}" stroke-width="6"/>`, { s });
const bloodDrop = (x, y, s = 1, o = 1) => drop(x, y, s, IB.blood, IB.bloodDk, o);
const topNote = (str, t, st, en = 1e9, col = C.blueUi, x = 1180, y = 96) => pop(badge(str, { fill: col, size: 40 }), t, st, x, y, { end: en });
// 大きくして見る まる
const LENS = { x: 1210, y: 470, r: 320 };
function lens(inner, t, st, { fill = '#fff7ea' } = {}) {
  const k = prog(t, st, 0.6); if (k <= 0) return '';
  return g(`<defs><clipPath id="lensc"><circle r="${LENS.r}"/></clipPath></defs><circle r="${LENS.r}" fill="${fill}"/><g clip-path="url(#lensc)">${inner}</g><circle r="${LENS.r}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`,
    { x: LENS.x, y: LENS.y, s: Math.max(back(k), 0.001), o: Math.min(1, k * 3) });
}
const zoomLines = (x, y, o = 1) => g(`<path d="M ${x} ${y - 20} L ${LENS.x - LENS.r * 0.8} ${LENS.y - LENS.r * 0.62} M ${x} ${y + 20} L ${LENS.x - LENS.r * 0.8} ${LENS.y + LENS.r * 0.62}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o });
// まるの 中の ひふ（上の はしが y）
function skinBand(y, t) {
  let d = `M -340 ${y}`;
  for (let i = 0; i <= 17; i++) d += ` L ${-340 + i * 40} ${F1(y + Math.sin(i * 1.9) * 7)}`;
  let b = `<path d="${d} L 340 340 L -340 340 Z" fill="${SKIN}" stroke="${SKIN_DK}" stroke-width="7" stroke-linejoin="round"/>`;
  for (let i = 0; i < 6; i++) b += `<ellipse cx="${-250 + i * 100}" cy="${y + 70 + (i % 2) * 40}" rx="16" ry="7" fill="${SKIN_DK}" opacity="0.35"/>`;
  return b;
}
const ironBand = (y) => `<rect x="-340" y="-340" width="680" height="${340 + y}" fill="${IB.iron}"/><rect x="-340" y="${y - 8}" width="680" height="8" fill="${IB.ironDk}"/><path d="M -260 ${y - 130} L 160 ${y - 130} M -120 ${y - 80} L 250 ${y - 80}" stroke="${IB.ironLt}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
// 公園
const parkBg = () => `<rect width="1920" height="1080" fill="${IB.sky}"/>${cloud(380, 200, 1.0)}${cloud(1450, 150, 0.8)}<rect y="790" width="1920" height="290" fill="${IB.ground}"/><rect y="790" width="1920" height="14" fill="${IB.groundDk}"/>${tree(1700, 800, 2.2)}${tree(140, 800, 1.6, '#57a35e')}`;
// よこから 見た 子ども（こしが 0,0。右むき）
function sideKid() {
  let b = `<rect x="-24" y="-6" width="48" height="128" rx="22" fill="#4a6fa5"/><ellipse cx="12" cy="122" rx="34" ry="16" fill="#e8553f"/>`;
  b += `<rect x="-30" y="-136" width="60" height="146" rx="28" fill="#f2b84b"/>`;
  b += `<circle cx="6" cy="-180" r="52" fill="${SKIN}"/><path d="M 20 -230 Q -58 -244 -48 -170 Q -44 -140 -30 -138 Q -30 -196 20 -206 Q 44 -210 54 -196 Q 50 -226 20 -230 Z" fill="${HAIR}"/>`;
  b += `<circle cx="34" cy="-182" r="6" fill="${C.ink}"/><path d="M 28 -158 Q 40 -150 50 -160" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="-162" r="11" fill="${CH.cheek}" opacity="0.8"/>`;
  b += `<path d="M 4 -104 Q 30 -60 8 -8" fill="none" stroke="${SKIN}" stroke-width="26" stroke-linecap="round"/>`;
  return b;
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4);
    let out = parkBg();
    // うしろの 鉄棒（正面）
    out += `<rect x="1010" y="520" width="26" height="280" rx="10" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="5"/><rect x="1410" y="520" width="26" height="280" rx="10" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="5"/>` + ironBar(1000, 1446, 540, 26);
    // てまえの 鉄棒（よこから）
    const BX = 600, BY = 420;
    out += `<rect x="${BX - 16}" y="${BY}" width="32" height="380" rx="12" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="5"/>`;
    const sp0 = c0 + 1.0, spD = Math.max(1.6, cueE(0) - c0 - 1.4), a = eio(prog(t, sp0, spD)) * 360;
    out += g(sideKid(), { x: BX, y: BY, r: a, s: 1.15 });
    out += `<circle cx="${BX}" cy="${BY}" r="22" fill="${IB.ironLt}" stroke="${IB.ironDk}" stroke-width="6"/>`;
    const gr = win(t, sp0 + 0.2, sp0 + spD + 0.4, 0.3);
    out += g(`<path d="M 0 -250 A 250 250 0 0 1 250 0" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-dasharray="26 20"/><path d="M 250 30 L 222 -16 L 278 -16 Z" fill="${C.ochre}"/>` + text(250, -230, 'ぐるん', { size: 64, w: 900, fill: C.ochre, extra: `stroke="${IB.sky}" stroke-width="14" paint-order="stroke"` }), { x: BX, y: BY, o: gr });
    // 手の においを かぐ（大きな絵）
    const zk = prog(t, c1 - 0.3, 0.5);
    if (zk > 0) {
      const FX = 700, FY = 470;
      let z = roomBg();
      const sniff = t >= mid(1, 0.6);
      z += g(kidFace(t, { eyes: t >= c3 ? 'closed' : 'open', mouth: t >= c3 ? 'flat' : sniff ? 'o' : 'smile' }), { x: FX, y: FY, s: 1.35 });
      const ha = eio(prog(t, c1 + 0.2, Math.max(1.0, mid(1, 0.6) - c1 - 0.2)));
      const HX = lerp(1280, 1040, ha), HY = lerp(980, 560, ha);
      z += g(palm(1.25), { x: HX, y: HY, r: -18 });
      if (sniff) {
        const so = prog(t, mid(1, 0.6), 0.5);
        for (let i = 0; i < 3; i++) { const yy = 500 + i * 46; let d = `M ${HX - 130} ${yy + 40}`; for (let j = 1; j <= 8; j++) d += ` L ${F1(lerp(HX - 130, FX + 30, j / 8))} ${F1(lerp(yy + 40, FY + 46, j / 8) + Math.sin(j * 1.1 + t * 4 + i * 2) * 14 * Math.sin(j / 8 * Math.PI))}`; z += `<path d="${d}" fill="none" stroke="${IB.smell}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${F1(so * 0.85)}"/>`; }
        z += smells(HX + 30, HY - 250, 130, t, so * 0.8);
      }
      z += pop(text(0, 0, 'てつくさい…', { size: 80, w: 900, fill: IB.ironDk, extra: `stroke="${IB.room}" stroke-width="18" paint-order="stroke"` }), t, c3 + 0.3, 1500, 330, { end: cueE(4) + 0.5 });
      [[330, 300, 120, -12], [1500, 560, 130, 10], [380, 700, 90, 8]].forEach(([x, y, sz, r], i) => {
        z += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${IB.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c4 + 0.4 + i * 0.5, cueE(4) + 0.6, 0.3) });
      });
      out += g(z, { o: zk });
      out += kidShow('B', t, 1600, 850, { s: 0.62, start: c1 + 1.4, n: 0, look: [-6, -2], end: c4 - 0.2, side: 'left' });
    }
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${IB.ironDk}">てつぼう</tspan>を さわると、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">てが <tspan fill="${C.redUi}">てつくさい</tspan>のは なぜ？</text>`, { x: 960, y: 530, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(palm(0.62), { x: -40, y: 60 }) + smells(-30, -80, 80, t, 1, IB.smell, 3, 34) + text(130, 10, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'てつくさい においの もとは？', { size: 60, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['てつぼうの てつ そのもの']], ['②', ['ての あせと、あぶら']], ['③', ['てつぼうに ぬって ある ペンキ']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 46))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(palm(0.5), { x: 0, y: 40 }) + smells(0, -80, 70, t, 1, IB.smell, 3, 30), t, cue(0) + 0.6, 1640, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 鉄そのものは におわない
const HAIRS = ['#3a2a22', '#6b4a2f', '#c9a35a', '#2b2b33', '#8a5a3a', '#b0b4b8', '#4a3a55'];
SCENES.push({
  id: 'notmetal',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    // a) 鉄の かたまり：におわない
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(ironBar(-420, 420, 0, 130), t, 0.3, 720, 430);
      const so = win(t, c0 + 0.4, mid(0, 0.55) + 0.5, 0.4);
      a += smells(720, 340, 170, t, so * 0.7, '#a9b0b8', 5, 130);
      a += pop(cross(0, 0, 1.5), t, mid(0, 0.55), 720, 250);
      a += pop(badge('てつ そのものは、におわない', { fill: IB.ironDk, size: 50, pad: 44 }), t, mid(0, 0.55) + 0.3, 720, 660);
      out += g(a, { o: aO });
      out += kidShow('K', t, 1640, 860, { s: 0.74, start: cue(1) - 0.5, n: 0, end: c2 - 0.5 });
    }
    // b) 7人が さわる
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(badge('7にんが てつを さわると…', { fill: C.blueUi, size: 42 }), t, c2, 960, 200, { end: c3 - 0.2 });
      const felt = mid(2, 0.62), up = eio(prog(t, c3 - 0.3, 0.6));
      for (let i = 0; i < 7; i++) {
        const x = 300 + i * 220, st = c2 + 0.3 + i * 0.18, y = lerp(470, 360, up);
        let p = g(miniFace(HAIRS[i], i, t >= felt + i * 0.08 ? 'o' : 'smile'), { s: 1.25 });
        p += `<rect x="-52" y="86" width="104" height="30" rx="15" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="5"/>` + g(fist(0.5), { x: 0, y: 98 });
        p += smells(0, -66, 60, t, prog(t, felt + i * 0.08, 0.3) * 0.9, IB.smell, 2, 30);
        b += pop(p, t, st, x, y);
      }
      b += pop(badge('みんな きんぞくの におい', { fill: IB.smell, size: 46 }), t, felt + 0.5, 960, 200, { end: c3 - 0.2 });
      // c) まじり合って できた におい
      const chips = [['あせ', IB.sweatDk], ['ひふの あぶら', IB.oilDk], ['てつ', IB.ironDk]];
      const st0 = c3 + 0.6, dt = Math.max(0.5, (cueE(3) - c3) * 0.14);
      const ws = chips.map(([s]) => tw(s, 50, 700, 0.04) + 88), res = 'あたらしい におい', wr = tw(res, 54, 700, 0.04) + 96;
      const total = ws.reduce((p, q) => p + q, 0) + wr + 70 * 2 + 110;
      let x = 960 - total / 2;
      chips.forEach(([s, col], i) => {
        b += pop(badge(s, { fill: col, size: 50, pad: 44 }), t, st0 + i * dt, x + ws[i] / 2, 650);
        x += ws[i];
        if (i < 2) { b += pop(text(0, 2, '＋', { size: 60, w: 900 }), t, st0 + i * dt + 0.2, x + 35, 650); x += 70; }
      });
      b += g(arrow2(x + 16, 650, x + 96, 650, C.ochre, 14), { o: prog(t, st0 + 3 * dt, 0.3) }); x += 110;
      b += pop(badge(res, { fill: IB.smell, size: 54, pad: 48 }), t, st0 + 3 * dt + 0.2, x + wr / 2, 650);
      b += smells(x + wr / 2, 596, 70, t, prog(t, st0 + 3 * dt + 0.5, 0.4), IB.smell, 3, 60);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. あせが 鉄を とかす
const SW = [-170, 20, 200].map((x, i) => ({ x, w: 62 + i * 8 }));
function gripInset(t, st, withBar = true, y = 470) {
  let b = card(420, 330, { fill: '#fff' });
  if (withBar) b += ironBar(-190, 190, 0, 44) + fist(1.25);
  else b += g(palm(0.62), { y: 30 });
  return pop(b, t, st, 400, y);
}
SCENES.push({
  id: 'sweat',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = roomBg() + topBadge();
    out += gripInset(t, 0.3) + g(`<circle cx="400" cy="470" r="${40 + 3 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 10"/>`, { o: win(t, 0.8, 3.0, 0.3) });
    out += zoomLines(620, 470, prog(t, 1.0, 0.4));
    const IY = -80, SY = 120;
    let inner = ironBand(IY) + skinBand(SY, t);
    const grow = eio(prog(t, c0 + 0.5, 1.6));
    SW.forEach((p, i) => {
      const h = (SY - IY + 10) * clamp(grow * 1.2);
      if (h <= 0) return;
      if (i === 0) inner += `<rect x="-340" y="${F1(SY + 12 - h)}" width="680" height="${F1(h + 6)}" fill="${IB.sweat}" opacity="0.9"/><rect x="-340" y="${F1(SY + 8 - h)}" width="680" height="6" fill="${IB.sweatDk}" opacity="${F1(h < SY - IY ? 0.9 : 0)}"/>`;
      // とけるところ（鉄が へこむ）と 鉄のつぶ
      const dis = prog(t, mid(0, 0.5) + i * 0.2, 1.4);
      inner += `<ellipse cx="${p.x}" cy="${IY - 2}" rx="${F1(p.w * 0.8 * dis)}" ry="${F1(16 * dis)}" fill="${IB.sweat}" opacity="0.92"/>`;
      for (let j = 0; j < 4; j++) {
        const k = prog(t, c1 - 0.3 + j * 0.35 + i * 0.15, 1.2); if (k <= 0) continue;
        inner += ion(p.x + (j - 1.5) * p.w * 0.36 + Math.sin(t * 2 + j + i) * 5, lerp(IY, IY + 50 + j * 34, eo(k)) + Math.sin(t * 1.6 + j * 2) * 5, 13 * Math.min(1, k * 2));
      }
    });
    out += lens(inner, t, 1.0);
    out += tag(LENS.x + 220, LENS.y - 200, 1700, 190, 'てつ', prog(t, 1.8, 0.3), { col: IB.ironDk });
    out += tag(LENS.x + 230, LENS.y + 220, 1700, 760, 'ての ひふ', prog(t, 2.1, 0.3), { col: '#a8684a' });
    out += tag(LENS.x + SW[2].x + 40, LENS.y + 60, 1720, 470, 'あせ', prog(t, c0 + 1.6, 0.3), { col: IB.sweatDk });
    out += tag(LENS.x + SW[0].x - 20, LENS.y + IY + 60, 690, 250, 'てつの つぶ', prog(t, c1 + 0.9, 0.3), { col: IB.ionDk });
    out += pop(badge('あせが、てつを すこしずつ とかす', { fill: IB.sweatDk, size: 40 }), t, mid(0, 0.4), 400, 740, { end: c1 });
    out += pop(badge('ちいさな てつの つぶが できる', { fill: IB.ionDk, size: 40 }), t, c1 + 0.3, 400, 740);
    return out;
  },
});

// 5. あぶらが こわれて においに
const OL = [-200, -40, 130].map((x, i) => ({ x, y: 96 - (i % 2) * 6, r: 46 + (i % 2) * 6 }));
SCENES.push({
  id: 'oil',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    out += gripInset(t, 0.3, false, 430) + zoomLines(620, 430, prog(t, 0.8, 0.4));
    const SY = 140;
    let inner = skinBand(SY, t);
    // お日さま
    const sun = win(t, mid(1, 0.45), c2 - 0.2, 0.4);
    if (sun > 0) { inner += g(sunDisc(0, 0, 54, 0.2), { x: -170, y: -210, o: sun }); for (let i = 0; i < 4; i++) inner += `<line x1="${-130 + i * 34}" y1="${-150 + i * 8}" x2="${-60 + i * 62}" y2="${20 - i * 8}" stroke="#ffcf4a" stroke-width="9" stroke-linecap="round" stroke-dasharray="20 18" stroke-dashoffset="${F1(-t * 60)}" opacity="${F1(sun * 0.8)}"/>`; }
    const chg = eio(prog(t, mid(1, 0.5), Math.max(1.0, cueE(1) - mid(1, 0.5) - 0.3)));
    const hitT = i => mid(2, 0.45) + i * 0.5;
    OL.forEach((p, i) => {
      const ap = prog(t, c0 + 0.6 + i * 0.3, 0.4); if (ap <= 0) return;
      const brk = prog(t, hitT(i), 0.5);
      if (brk < 1) inner += oilBlob(p.x + (brk > 0 ? Math.sin(t * 50) * 5 : 0), p.y, p.r * Math.min(1, back(ap)) * (1 - brk * 0.5), chg, 1 - brk);
      // こわれた かけら → においの つぶ
      if (brk > 0) for (let j = 0; j < 3; j++) {
        const rise = prog(t, c3 + 0.2 + j * 0.25 + i * 0.15, 2.6), ang = -Math.PI / 2 + (j - 1) * 0.9;
        const fx = p.x + Math.cos(ang) * 50 * eo(brk) + Math.sin(t * 2 + j + i) * 10 * rise, fy = p.y - 20 + Math.sin(ang) * 40 * eo(brk) - rise * (250 + j * 40);
        inner += `<circle cx="${F1(fx)}" cy="${F1(fy)}" r="${F1(15 + rise * 5)}" fill="${mix(IB.oil2, IB.smell, clamp(rise * 3))}" stroke="${mix(IB.oil2Dk, '#6a3f99', clamp(rise * 3))}" stroke-width="4" opacity="${F1(1 - clamp((rise - 0.75) * 4))}"/>`;
      }
      // 鉄のつぶが とんでくる
      const fl = prog(t, hitT(i) - 0.9, 0.9);
      if (fl > 0 && brk < 1) inner += ion(lerp(p.x + 180, p.x + 20, eo(fl)), lerp(-260, p.y - p.r * 0.6, fl * fl), 16, 1 - brk);
    });
    inner += smells(-40, -40, 220, t, prog(t, c3 + 1.2, 0.6) * 0.75, IB.smell, 3, 150);
    out += lens(inner, t, 0.8);
    out += tag(LENS.x + OL[2].x + 30, LENS.y + OL[2].y - 20, 1700, 300, 'あぶら', win(t, c0 + 1.4, mid(1, 0.5), 0.3), { col: IB.oilDk });
    out += tag(LENS.x + OL[2].x + 30, LENS.y + OL[2].y - 20, 1690, 300, 'かわった あぶら', win(t, mid(1, 0.5) + 0.8, hitT(2), 0.3), { col: IB.oil2Dk, size: 40 });
    out += tag(LENS.x + 230, LENS.y + 240, 1700, 760, 'ての ひふ', win(t, 1.4, cue(4) - 0.6, 0.3), { col: '#a8684a' });
    out += pop(badge('ひふには、あぶらが ある', { fill: IB.oilDk, size: 40 }), t, c0 + 0.6, 400, 740, { end: c1 });
    out += pop(badge('すこし かわった あぶらに', { fill: IB.oil2Dk, size: 40 }), t, c1 + 0.4, 400, 740, { end: c2 });
    out += pop(badge('てつの つぶが、こわす', { fill: IB.ionDk, size: 40 }), t, c2 + 0.4, 400, 740, { end: c3 });
    // キノコ ＋ 金属 の におい
    const mk = prog(t, c3 + 0.5, 0.4);
    if (mk > 0) {
      out += pop(card(560, 196) + g(mushroom(0.85), { x: -160, y: -22 }) + text(-30, -30, '＋', { size: 56, w: 900 }) + g(nut(0.78), { x: 110, y: -34 }) + smells(210, 0, 70, t, 1, IB.smell, 2, 30) +
        ctext(0, 62, 'キノコと きんぞくの ような におい', { size: 30, w: 900, fill: '#6a3f99' }), t, c3 + 0.5, 400, 738);
    }
    out += kidShow('S', t, 1750, 860, { s: 0.56, start: cue(4) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 6. 人の体の においの 一種
SCENES.push({
  id: 'body',
  draw(t) {
    const c0 = 0.2, c1 = cue(0);
    let out = roomBg() + topBadge();
    out += pop(g(palm(1.5), { r: -8 }), t, 0.3, 520, 560);
    out += smells(540, 250, 130, t, prog(t, c0 + 0.3, 0.5) * (0.45 + 0.1 * Math.sin(t * 2)), IB.smell, 3, 70);
    // 研究者の ことば
    const q = 'ひとの からだの', q2 = 'においの いっしゅ';
    out += pop(card(820, 420) + ctext(0, -140, 'けんきゅうしゃの ことば', { size: 34, w: 700, fill: C.muted }) +
      text(-350, -60, '「', { size: 80, w: 900, fill: C.ochre }) + ctext(0, -40, q, { size: 68, w: 900, fill: C.redUi }) + ctext(0, 56, q2, { size: 68, w: 900, fill: C.redUi }) + text(350, 76, '」', { size: 80, w: 900, fill: C.ochre }) +
      ctext(0, 160, 'てつを さわった ときの におい', { size: 34, w: 700 }), t, c1 + 0.8, 1320, 470);
    out += g(arrow2(760, 470, 880, 470, C.ochre, 16), { o: prog(t, c1 + 0.5, 0.4) });
    return out;
  },
});

// 7. 鉄のつぶの 水でも
SCENES.push({
  id: 'ion',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = roomBg() + topBadge();
    const side = (x, st, col, dk, label, ok, sm) => {
      let b = card(760, 640);
      b += ctext(0, -262, label, { size: fit(label, 680, 40, 900), w: 900, fill: dk });
      // 小さな びん
      let dots = ''; for (let i = 0; i < 7; i++) dots += ion(-230 + (rnd(i, 3) - 0.5) * 70, -90 + rnd(i, 4) * 70, 9, 1, col, dk);
      b += `<rect x="-282" y="-150" width="104" height="150" rx="18" fill="${IB.sweat}" stroke="${IB.sweatDk}" stroke-width="6"/><rect x="-262" y="-178" width="64" height="34" rx="8" fill="#fff" stroke="${IB.sweatDk}" stroke-width="6"/>` + dots;
      b += arrow2(-160, -70, -90, -30, C.ochre, 12);
      b += g(palm(1.0), { x: 60, y: 90 });
      const dk2 = prog(t, st + 0.5, 0.6);
      b += g(`<ellipse rx="56" ry="38" fill="${IB.sweat}" stroke="${IB.sweatDk}" stroke-width="5" opacity="0.9"/>` + [0, 1, 2, 3].map(i => ion(-26 + i * 17, (i % 2) * 14 - 7, 8, 1, col, dk)).join(''), { x: 60, y: 110, s: Math.max(0.001, back(dk2)), o: dk2 });
      if (sm) b += smells(70, -110, 90, t, prog(t, st + 1.3, 0.5) * 0.9, IB.smell, 3, 44);
      b += pop(ok ? `<circle r="56" fill="none" stroke="${C.green}" stroke-width="16"/>` : cross(0, 0, 0.7), t, st + 1.6, 280, -150);
      b += pop(badge(ok ? 'おなじ におい' : 'におわない', { fill: ok ? IB.smell : C.muted, size: 40 }), t, st + 1.8, 60, 276);
      return pop(b, t, st, x, 470);
    };
    out += side(510, c0 + 0.2, IB.ion, IB.ionDk, 'てつの つぶを とかした みず', true, true);
    out += side(1410, c1 + 0.2, IB.ion3, IB.ion3Dk, 'しゅるいの ちがう てつの つぶ', false, false);
    return out;
  },
});

// 8. かぎ・硬貨も 同じ
SCENES.push({
  id: 'coin',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const its = [[460, keyIcon(1.0), -50, 'かぎ'], [960, coin10(1.15), 0, '10えんだま'], [1440, coin5(1.15), 0, '5えんだま']];
    its.forEach(([x, ic, dx, name], i) => {
      out += pop(g(ic, { x: dx }) + ctext(0, 150, name, { size: 44, w: 900 }), t, c0 + 0.3 + i * 0.4, x, 400, { s: 1.3 });
      out += smells(x, 240, 90, t, prog(t, mid(0, 0.55) + i * 0.2, 0.5) * 0.85, IB.smell, 3, 44);
    });
    out += pop(badge('おなじ しくみで におう', { fill: IB.smell, size: 46 }), t, mid(0, 0.6), 960, 770, { end: c1 });
    out += chipsRow([['てつ', IB.ironDk], ['どう', IB.copperDk], ['しんちゅう', IB.brassDk]], t, 960, 770, { size: 48, gap: 60, start: c1 + 0.3, step: Math.max(0.5, (cueE(1) - c1) * 0.28) });
    const o2 = prog(t, c2 - 0.1, 0.3);
    out += g(`<rect x="400" y="700" width="1120" height="140" fill="${IB.room}"/>`, { o: o2 });
    out += pop(badge('どうに すこし ほかの きんぞく', { fill: IB.copperDk, size: 36 }), t, c2 + 0.4, 960, 730);
    out += pop(badge('しんちゅう', { fill: IB.brassDk, size: 40 }), t, mid(2, 0.6), 1440, 730);
    return out;
  },
});

// 9. 血も 同じ におい
SCENES.push({
  id: 'blood',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = roomBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      // 大きな しずくの 中に 鉄
      let dots = ''; for (let i = 0; i < 6; i++) { const [px, py] = sunPt6(i); dots += ion(px + Math.sin(t * 1.5 + i) * 4, py + 30 + Math.cos(t * 1.3 + i * 2) * 4, 15 * prog(t, c0 + 0.8 + i * 0.12, 0.3)); }
      a += pop(bloodDrop(0, 0, 5.2) + dots + ctext(0, 290, 'ち', { size: 60, w: 900, fill: IB.bloodDk }), t, 0.3, 470, 400);
      a += tag(500, 440, 760, 250, 'てつ', prog(t, c0 + 1.4, 0.3), { col: IB.ionDk });
      // 皮ふに つくと 同じ におい
      const k = prog(t, c1 + 0.3, 0.5);
      a += g(arrow2(820, 470, 960, 470, C.ochre, 16), { o: k });
      a += pop(g(palm(1.25), { r: -6 }) + bloodDrop(0, 30, 1.2), t, c1 + 0.5, 1300, 540);
      a += smells(1310, 250, 110, t, prog(t, mid(1, 0.45), 0.5) * 0.85, IB.smell, 3, 60);
      a += pop(badge('にた きんぞくの におい', { fill: IB.smell, size: 44 }), t, mid(1, 0.5), 1300, 800);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      // 大昔
      let b = `<rect width="1920" height="1080" fill="#f6e3bd"/><path d="M 0 640 Q 400 520 800 620 T 1920 580 L 1920 1080 L 0 1080 Z" fill="#d9c08a"/><path d="M 0 760 Q 500 700 1000 760 T 1920 740 L 1920 1080 L 0 1080 Z" fill="#b9c88a"/>` + topBadge();
      b += pop(badge('おおむかし', { fill: C.ochre, size: 44 }), t, c2 + 0.2, 1100, 96) + pop(badge('けんきゅうしゃの かんがえ', { fill: C.blueUi, size: 40 }), t, c2 + 0.5, 1000, 250, { end: c3 + 0.3 });
      // 人（はなで かぐ）
      b += pop(g(kidFace(t, { eyes: 'open', mouth: 'o' }), { s: 1.0 }) + `<path d="M -150 20 Q -190 120 -120 180 L 120 180 Q 190 120 150 20 Q 100 150 0 150 Q -100 150 -150 20 Z" fill="#8a6a44"/>`, t, c2 + 0.1, 430, 520);
      // しげみと 動物
      const ax = 1480;
      b += pop(`<path d="M -60 -120 L -76 -200 M -76 -160 L -104 -180 M 40 -120 L 56 -200 M 56 -160 L 84 -180" stroke="#7a5a3a" stroke-width="12" stroke-linecap="round" fill="none"/><ellipse cx="-10" cy="-80" rx="74" ry="62" fill="#b98a58"/><ellipse cx="-84" cy="-110" rx="26" ry="14" fill="#b98a58" transform="rotate(-30 -84 -110)"/><ellipse cx="64" cy="-110" rx="26" ry="14" fill="#b98a58" transform="rotate(30 64 -110)"/><circle cx="-34" cy="-84" r="8" fill="${C.ink}"/><circle cx="14" cy="-84" r="8" fill="${C.ink}"/><ellipse cx="-10" cy="-46" rx="14" ry="10" fill="#5a3f28"/>` +
        `<ellipse cx="0" cy="20" rx="220" ry="90" fill="#6fa35a"/><circle cx="-150" cy="-10" r="70" fill="#6fa35a"/><circle cx="130" cy="-20" r="80" fill="#6fa35a"/><circle cx="-10" cy="-30" r="60" fill="#7fb468"/>`, t, c2 + 0.3, ax, 620);
      // においの 道
      const so = prog(t, mid(3, 0.15), 0.8);
      for (let i = 0; i < 2; i++) { let d = ''; for (let j = 0; j <= 16; j++) { const u = j / 16; d += `${j ? 'L' : 'M'} ${F1(lerp(ax - 250, 560, u * so))} ${F1(lerp(600, 560, u * so) + i * 34 + Math.sin(j * 0.9 + t * 3 + i * 2) * 16)} `; } b += `<path d="${d}" fill="none" stroke="${IB.smell}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${so > 0 ? 0.8 : 0}"/>`; }
      b += pop(text(0, 0, 'くんくん', { size: 56, w: 900, fill: '#6a3f99', extra: `stroke="#f6e3bd" stroke-width="12" paint-order="stroke"` }), t, mid(3, 0.25), 720, 350);
      b += pop(badge('ちの においを かぎわける ちから…', { fill: IB.bloodDk, size: 42 }), t, mid(3, 0.4), 1000, 250, { end: c4 });
      b += pop(badge('どうぶつや なかまを みつけるのに やくだった…', { fill: C.accent, size: 40 }), t, c4 + 0.5, 1000, 250);
      b += pop(badge('かも しれない（けんきゅうしゃの かんがえ）', { fill: C.ochre, size: 38 }), t, mid(3, 0.7), 1000, 785);
      out += g(b, { o: bO });
    }
    return out;
  },
});
function sunPt6(i) { const a = i * 2.39996, r = 62 * Math.sqrt((i + 0.5) / 6); return [Math.cos(a) * r, Math.sin(a) * r]; }

// 10. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, L1 = 'ての あせと、あぶら', sz = fit(L1, 1040, 56, 900);
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 630;
      a += pop(drop(-40, 0, 1.3) + ion(30, 10, 20) + ctext(0, 118, 'あせが てつを とかす', { size: 36, w: 900, fill: IB.sweatDk }), t, 1.8, 430, Y - 10);
      a += g(arrow2(650, Y, 770, Y, C.ochre, 16), { o: prog(t, 2.2, 0.4) });
      a += pop(oilBlob(-10, 0, 40, 1) + ion(56, -30, 16) + ctext(0, 118, 'あぶらを こわす', { size: 36, w: 900, fill: IB.oil2Dk }), t, 2.5, 960, Y - 10);
      a += g(arrow2(1150, Y, 1270, Y, C.ochre, 16), { o: prog(t, 2.9, 0.4) });
      a += pop(smells(0, 50, 100, t, 1, IB.smell, 3, 44) + ctext(0, 118, 'におい', { size: 40, w: 900, fill: '#6a3f99' }), t, 3.2, 1480, Y - 10);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`, wr = g(warnIcon, { s: 0.62 });
      const items = [
        [dot(C.blueUi), 'てつぼうで あそんだ あと、ての においを かぐ', C.ink, cue(1)],
        [dot(C.accent), 'せっけんで てを あらって、もう いちど かぐ', C.ink, cue(2)],
        [dot(C.redUi), '10えんだまや 5えんだまを にぎった てと、くらべる', C.ink, cue(3)],
        [wr, 'かいだ あとは、てを あらってから おやつを たべる', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 320 + i * 110); });
      const PX = 1560, PY = 500;
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(card(520, 500, { fill: IB.room }) + g(palm(1.0), { y: 90 }) + smells(0, -80, 100, t, 1, IB.smell, 3, 44), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) {
        let p = card(520, 500, { fill: IB.room }) + g(palm(1.0), { y: 90 });
        for (let i = 0; i < 9; i++) p += `<circle cx="${F1((rnd(i, 5) - 0.5) * 240)}" cy="${F1(60 + (rnd(i, 6) - 0.5) * 230 + Math.sin(t * 2 + i) * 6)}" r="${F1(16 + rnd(i, 7) * 18)}" fill="#fff" fill-opacity="0.75" stroke="#9fd0ea" stroke-width="4"/>`;
        p += g(`<rect x="-60" y="-34" width="120" height="68" rx="26" fill="#f7c9d6" stroke="#d58aa2" stroke-width="5"/>`, { x: -150, y: -170, r: -12 });
        p += pop(text(0, 0, '？', { size: 90, w: 900, fill: C.ochre }), t, mid(2, 0.7), 150, -160);
        b += g(p, { x: PX, y: PY, o: p2 });
      }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(520, 500, { fill: IB.room }) + g(coin10(0.9), { x: -110, y: 20 }) + g(coin5(0.9), { x: 110, y: 20 }) + smells(-110, -80, 70, t, 0.9, IB.smell, 2, 36) + smells(110, -80, 70, t, 0.9, IB.smell, 2, 36), { x: PX, y: PY, o: p3 });
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) {
        let p = card(520, 500, { fill: IB.room }) + g(palm(0.8), { x: -110, y: 60 });
        for (let i = 0; i < 6; i++) p += `<circle cx="${F1(-110 + (rnd(i, 5) - 0.5) * 190)}" cy="${F1(40 + (rnd(i, 6) - 0.5) * 190)}" r="${F1(12 + rnd(i, 7) * 14)}" fill="#fff" fill-opacity="0.75" stroke="#9fd0ea" stroke-width="4"/>`;
        p += arrow2(10, 30, 70, 30, C.ochre, 12);
        p += `<circle cx="150" cy="30" r="62" fill="#e9b872" stroke="#a8742c" stroke-width="6"/><circle cx="130" cy="14" r="8" fill="#7a4a22"/><circle cx="168" cy="22" r="8" fill="#7a4a22"/><circle cx="146" cy="52" r="8" fill="#7a4a22"/>`;
        b += g(p, { x: PX, y: PY, o: p4 });
      }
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
    const pg = 'くわしくは サイトの「てつぼうを さわった あと、てが てつくさいのは どうして？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, pg, { size: fit(pg, 1160, 30), w: 700, fill: '#d9e6dc' }), { x: 1040, y: 778, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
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
