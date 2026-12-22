// ---------- カメ の道具 ----------
const TU = {
  sky: '#e3f3fb', water: '#9fd3e8', waterDk: '#6fb4d2', bank: '#b9d98a', bankDk: '#8fbb5c', rock: '#b7b2a8', rockDk: '#8d877b', room: '#f4f1e2',
  shell: '#86a857', shellDk: '#4c6e2e', shellLt: '#a9c77b', skin: '#b5cf7a', skinDk: '#6f9140', belly: '#e0d49a', bellyDk: '#b0a160',
  bone: '#f6eed8', boneDk: '#b9a777', rib: '#2f7fd0', ribDk: '#1f5c9e', scap: '#e0503a', human: '#fbe3cd', humanDk: '#d9a273', lung: '#f4a9b4', lungDk: '#d9707f', mus: '#f09a3c',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const roomBg = () => `<rect width="1920" height="1080" fill="${TU.room}"/>`;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};

// ---- よこから みた カメ（あたまは みぎ。げんてん＝おなかの したの まんなか） ----
//   tuck: 0 のばす → 1 ひっこめる ／ cut: なかを みせる ／ lung: はいの ふくらみ 0〜1
function turtleSide(t, { tuck = 0, cut = false, lung = 0.5, blink = false } = {}) {
  const k = 1 - tuck;
  let s = `<path d="M -190 -40 Q ${F1(-200 - 60 * k)} -30 ${F1(-210 - 70 * k)} -6" fill="none" stroke="${TU.skin}" stroke-width="20" stroke-linecap="round"/>`;
  [-112, 112].forEach(x => { const h = 12 + 62 * k; s += `<rect x="${x - 32}" y="-20" width="64" height="${F1(h + 20)}" rx="26" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/>`; });
  const hx = 120 + 150 * k;
  s += `<g transform="translate(${F1(hx)} ${F1(-70 - 16 * k)})"><rect x="-150" y="-20" width="160" height="46" rx="20" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/><ellipse cx="24" cy="-6" rx="54" ry="42" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/>` +
    (blink ? `<path d="M 30 -18 L 50 -18" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` : `<circle cx="40" cy="-18" r="8" fill="${C.ink}"/><circle cx="42" cy="-21" r="3" fill="#fff"/>`) + `<path d="M 50 8 Q 64 12 76 2" fill="none" stroke="${TU.skinDk}" stroke-width="5" stroke-linecap="round"/></g>`;
  s += `<path d="M -176 -30 L 176 -30 Q 190 6 156 8 L -156 8 Q -190 6 -176 -30 Z" fill="${TU.belly}" stroke="${TU.bellyDk}" stroke-width="6" stroke-linejoin="round"/>`;
  const dome = 'M -204 -34 Q -204 -214 0 -218 Q 204 -214 204 -34 Z';
  if (!cut) {
    s += `<path d="${dome}" fill="${TU.shell}" stroke="${TU.shellDk}" stroke-width="8" stroke-linejoin="round"/>`;
    s += `<path d="M -70 -206 L -96 -120 L -150 -60 M 70 -206 L 96 -120 L 150 -60 M -96 -120 L 96 -120 M -40 -120 L -56 -40 M 40 -120 L 56 -40 M -204 -70 L 204 -70" fill="none" stroke="${TU.shellDk}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
    s += `<path d="M -150 -150 Q -100 -196 -30 -200" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.35"/>`;
  } else {
    s += `<path d="${dome}" fill="#f1f4dc"/>`;
    const l = 0.8 + 0.2 * lung, m = (1 - lung) * 22;
    s += `<ellipse cx="0" cy="-128" rx="${F1(96 * l)}" ry="${F1(52 * l)}" fill="${TU.lung}" stroke="${TU.lungDk}" stroke-width="6"/>`;
    s += `<ellipse cx="${F1(138 - m)}" cy="-76" rx="30" ry="46" fill="${TU.mus}" stroke="#c9731c" stroke-width="5"/><ellipse cx="${F1(-138 + m)}" cy="-76" rx="30" ry="46" fill="${TU.mus}" stroke="#c9731c" stroke-width="5"/>`;
    s += `<path d="${dome}" fill="none" stroke="${TU.shell}" stroke-width="26" stroke-linejoin="round"/><path d="${dome}" fill="none" stroke="${TU.shellDk}" stroke-width="5" stroke-linejoin="round" transform="translate(0 -1) scale(1.06 1.06) translate(0 7)"/>`;
  }
  return s;
}
// ---- うえから みた カメ（あたまは みぎ。げんてん＝こうらの まんなか） ----
const edgeY = x => 205 * Math.sqrt(Math.max(0, 1 - (x / 270) * (x / 270)));
function topBody(tuck = 0) {
  const k = 1 - tuck;
  let s = `<path d="M -262 0 L ${F1(-262 - 70 * k)} 0" stroke="${TU.skin}" stroke-width="22" stroke-linecap="round"/>`;
  [[170, -178, -42], [170, 178, 42], [-170, -178, 42], [-170, 178, -42]].forEach(([x, y, r]) => { s += `<ellipse cx="${F1(x * (0.82 + 0.18 * k))}" cy="${F1(y * (0.8 + 0.2 * k))}" rx="70" ry="40" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6" transform="rotate(${r} ${x} ${y})"/>`; });
  s += `<rect x="200" y="-28" width="${F1(40 + 80 * k)}" height="56" rx="24" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/><ellipse cx="${F1(250 + 96 * k)}" cy="0" rx="60" ry="50" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/><circle cx="${F1(272 + 96 * k)}" cy="-26" r="7" fill="${C.ink}"/><circle cx="${F1(272 + 96 * k)}" cy="26" r="7" fill="${C.ink}"/>`;
  return s;
}
const RIBX = [-196, -142, -88, -34, 20, 74, 128, 182];
function topBones(ribK = 1, o = 1) {
  if (o <= 0) return '';
  let s = '';
  RIBX.forEach((x, i) => { const fan = (i - 3.5) * 9 * ribK, len = lerp(64, edgeY(x + fan) - 26, ribK), w = lerp(12, 40, ribK);
    [-1, 1].forEach(sd => { s += `<line x1="${x}" y1="0" x2="${F1(x + fan)}" y2="${F1(sd * len)}" stroke="${TU.ribDk}" stroke-width="${F1(w + 6)}" stroke-linecap="round"/>`; });
    [-1, 1].forEach(sd => { s += `<line x1="${x}" y1="0" x2="${F1(x + fan)}" y2="${F1(sd * len)}" stroke="${TU.rib}" stroke-width="${F1(w)}" stroke-linecap="round"/>`; }); });
  s += `<line x1="-236" y1="0" x2="236" y2="0" stroke="${TU.boneDk}" stroke-width="34" stroke-linecap="round"/><line x1="-236" y1="0" x2="236" y2="0" stroke="${TU.bone}" stroke-width="26" stroke-linecap="round"/>`;
  for (let x = -210; x <= 210; x += 42) s += `<line x1="${x}" y1="-13" x2="${x}" y2="13" stroke="${TU.boneDk}" stroke-width="4"/>`;
  return g(s, { o });
}
const topShell = (o = 1, line = 1) => `<ellipse rx="270" ry="205" fill="${TU.shell}" opacity="${F1(o)}"/>` +
  `<g opacity="${F1(Math.max(o, line) * 0.6)}" fill="none" stroke="${TU.shellDk}" stroke-width="5" stroke-linejoin="round"><path d="M -160 -62 L -70 -62 L -30 0 L -70 62 L -160 62 L -200 0 Z M -30 0 L 30 0 M 30 0 L 70 -62 L 160 -62 L 200 0 L 160 62 L 70 62 Z M -70 -62 L -90 -150 M 70 -62 L 90 -150 M -70 62 L -90 150 M 70 62 L 90 150 M -160 -62 L -210 -110 M 160 -62 L 210 -110 M -160 62 L -210 110 M 160 62 L 210 110 M 0 -62 L 0 -200 M 0 62 L 0 200"/></g>` +
  `<ellipse rx="270" ry="205" fill="none" stroke="${TU.shellDk}" stroke-width="9"/>`;
// ---- ひとの むね（まえから）。b = いきで ふくらむ 0〜1 ----
function humanFront(t, { bones = 1, b = 0, lungs = 0 } = {}) {
  let s = `<rect x="-34" y="-216" width="68" height="60" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="6"/><circle cy="-270" r="78" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="6"/><path d="M -60 -330 Q 0 -372 60 -330 Q 30 -344 0 -340 Q -30 -344 -60 -330 Z" fill="#4a3a2c" stroke="#4a3a2c" stroke-width="20" stroke-linejoin="round"/>` +
    `<circle cx="-26" cy="-272" r="7" fill="${C.ink}"/><circle cx="26" cy="-272" r="7" fill="${C.ink}"/><path d="M -16 -244 Q 0 -232 16 -244" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M -150 -176 Q -206 -170 -210 -110 L -220 120 L -168 120 L -160 -40 L -150 210 L 150 210 L 160 -40 L 168 120 L 220 120 L 210 -110 Q 206 -170 150 -176 Q 0 -196 -150 -176 Z" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="6" stroke-linejoin="round"/>`;
  if (bones <= 0) return s;
  let bn = '';
  if (lungs > 0) bn += g(`<ellipse cx="-58" cy="-30" rx="${F1(44 + 8 * b)}" ry="${F1(86 + 8 * b)}" fill="${TU.lung}" stroke="${TU.lungDk}" stroke-width="5"/><ellipse cx="58" cy="-30" rx="${F1(44 + 8 * b)}" ry="${F1(86 + 8 * b)}" fill="${TU.lung}" stroke="${TU.lungDk}" stroke-width="5"/>`, { o: lungs });
  bn += `<line x1="0" y1="-170" x2="0" y2="190" stroke="${TU.boneDk}" stroke-width="30" stroke-linecap="round"/><line x1="0" y1="-170" x2="0" y2="190" stroke="${TU.bone}" stroke-width="22" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) { const y = -140 + i * 42, w = (92 + i * 7) * (1 + 0.09 * b);
    [-1, 1].forEach(sd => { bn += `<path d="M 0 ${y} Q ${F1(sd * w * 1.3)} ${y - 16} ${F1(sd * w)} ${y + 30} Q ${F1(sd * w * 0.62)} ${y + 54} ${sd * 16} ${y + 44}" fill="none" stroke="${TU.rib}" stroke-width="13" stroke-linecap="round"/>`; }); }
  return s + g(bn, { o: bones });
}
// ---- わぎり（せなかが うえ）----
const xsHuman = () => `<ellipse rx="232" ry="168" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="7"/>` +
  [-1, 1].map(sd => `<path d="M ${sd * 26} -60 Q ${sd * 150} -92 ${sd * 160} 10 Q ${sd * 150} 92 ${sd * 36} 98" fill="none" stroke="${TU.rib}" stroke-width="22" stroke-linecap="round"/>`).join('') +
  [-1, 1].map(sd => `<line x1="${sd * 52}" y1="-126" x2="${sd * 164}" y2="-90" stroke="${TU.scap}" stroke-width="22" stroke-linecap="round"/>`).join('') +
  `<circle cy="-62" r="30" fill="${TU.bone}" stroke="${TU.boneDk}" stroke-width="6"/>`;
const XP0 = [-200, 40, -200, -150, 0, -150, 200, -150, 200, 40, 200, 130, 0, 130, -200, 130, -200, 40];
const XP1 = [-262, 62, -252, -168, 0, -168, 252, -168, 262, 62, 256, 104, 0, 104, -256, 104, -262, 62];
function xsTurtle(k = 1) {
  const p = XP0.map((v, i) => F1(lerp(v, XP1[i], k)));
  const d = `M ${p[0]} ${p[1]} Q ${p[2]} ${p[3]} ${p[4]} ${p[5]} Q ${p[6]} ${p[7]} ${p[8]} ${p[9]} Q ${p[10]} ${p[11]} ${p[12]} ${p[13]} Q ${p[14]} ${p[15]} ${p[16]} ${p[17]} Z`;
  let s = `<path d="${d}" fill="#eef2d6" stroke="${mix(TU.skinDk, TU.shell, k)}" stroke-width="${F1(lerp(8, 30, k))}" stroke-linejoin="round"/>`;
  [-1, 1].forEach(sd => { s += `<line x1="${F1(sd * lerp(150, 126, k))}" y1="${F1(lerp(-84, -64, k))}" x2="${F1(sd * lerp(162, 150, k))}" y2="${F1(lerp(20, 44, k))}" stroke="${TU.scap}" stroke-width="22" stroke-linecap="round"/>`; });
  [-1, 1].forEach(sd => { s += `<path d="M ${sd * 24} ${F1(lerp(-112, -146, k))} Q ${F1(sd * lerp(78, 208, k))} ${F1(lerp(-122, -160, k))} ${F1(sd * lerp(104, 250, k))} ${F1(lerp(-76, 20, k))}" fill="none" stroke="${TU.rib}" stroke-width="${F1(lerp(18, 24, k))}" stroke-linecap="round"/>`; });
  s += `<circle cy="${F1(lerp(-108, -138, k))}" r="27" fill="${TU.bone}" stroke="${TU.boneDk}" stroke-width="6"/>`;
  return s;
}
const legend = (items, size = 40) => items.map(([col, str], i) => `<rect x="0" y="${i * 66 - 13}" width="58" height="26" rx="13" fill="${col}"/>` + text(78, i * 66 + 2, str, { size, w: 900, anchor: 'start', fill: C.ink })).join('');
// カタツムリ（みぎむき。げんてん＝あしもと）
const snail = () => `<path d="M -150 0 Q -160 -40 -90 -44 L 110 -44 Q 170 -50 176 -96 Q 196 -100 200 -70 Q 200 -10 150 0 Z" fill="#f0d9a6" stroke="#b58f4a" stroke-width="6" stroke-linejoin="round"/><line x1="182" y1="-96" x2="196" y2="-146" stroke="#b58f4a" stroke-width="6" stroke-linecap="round"/><circle cx="197" cy="-150" r="8" fill="${C.ink}"/><line x1="166" y1="-92" x2="162" y2="-134" stroke="#b58f4a" stroke-width="6" stroke-linecap="round"/><circle cx="162" cy="-138" r="7" fill="${C.ink}"/>` +
  `<circle cx="-10" cy="-120" r="104" fill="#c98b4f" stroke="#8a5a2a" stroke-width="7"/><path d="M -10 -120 m 0 -74 a 74 74 0 1 0 60 30 a 48 48 0 1 0 -64 -4 a 24 24 0 1 0 20 -10" fill="none" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/>`;
// いけ
const pond = t => `<rect width="1920" height="1080" fill="${TU.sky}"/><ellipse cx="400" cy="560" rx="700" ry="150" fill="${TU.bank}"/><ellipse cx="1600" cy="590" rx="620" ry="130" fill="${TU.bankDk}"/>` +
  `<rect y="600" width="1920" height="480" fill="${TU.water}"/>` + [[260, 700], [1280, 760], [620, 860], [1560, 660]].map(([x, y], i) => `<path d="M ${F1(x + Math.sin(t + i) * 10)} ${y} q 30 -12 60 0 q 30 12 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`).join('') +
  `<ellipse cx="1700" cy="900" rx="560" ry="150" fill="${TU.bank}"/>`;
const rock = (x, y) => `<path d="M ${x - 330} ${y + 110} Q ${x - 340} ${y - 10} ${x - 180} ${y - 4} L ${x + 200} ${y - 4} Q ${x + 350} ${y} ${x + 340} ${y + 110} Z" fill="${TU.rock}" stroke="${TU.rockDk}" stroke-width="7" stroke-linejoin="round"/><path d="M ${x - 220} ${y + 40} q 40 -14 80 0 M ${x + 60} ${y + 60} q 40 -14 80 0" fill="none" stroke="${TU.rockDk}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
const sunRays = (x, y, t) => `<circle cx="${x}" cy="${y}" r="70" fill="#ffd95a"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-92" x2="0" y2="${F1(-124 - Math.sin(t * 3 + a) * 8)}" stroke="#ffd95a" stroke-width="12" stroke-linecap="round" transform="translate(${x} ${y}) rotate(${a})"/>`).join('');

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = pond(t) + sunRays(260, 220, t) + rock(860, 650);
    const ts = mid(1, 0.12), tuck = eio(prog(t, ts + 0.5, 0.7));
    out += g(turtleSide(t, { tuck, blink: (t % 3.2) > 3.05 }), { x: 860, y: 640 + Math.sin(prog(t, ts, 0.3) * Math.PI) * -14, s: 1.15 });
    out += g(text(0, 0, '！', { size: 130, w: 900, fill: C.red }), { x: 1260, y: 330, o: win(t, ts, ts + 1.0, 0.15) });
    out += g(text(0, 0, 'すっ', { size: 84, w: 900, fill: C.ochre, extra: `stroke="${TU.sky}" stroke-width="14" paint-order="stroke"` }), { x: 1250, y: 420, r: -8, o: win(t, ts + 0.6, cueE(1) + 0.3, 0.25) });
    out += kidShow('S', t, 1640, 850, { s: 0.55, start: cue(2) - 1.3, n: 0, look: [-6, -2], side: 'left' });
    [[420, 330, 120, -12], [1320, 250, 130, 10], [560, 520, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${TU.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="130" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${TU.shellDk}">カメ</tspan>は、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.red}">こうら</tspan>を ぬげるの？</text>`, { x: 960, y: 510, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(turtleSide(t), { s: 0.7 }), t, t0 + 1.8, 930, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'カメは こうらを ぬげるのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'ぬげる。おおきく なったら、べつの こうらに ひっこし'], ['②', 'ぬげない。こうらは、カメの からだの ほねだから'], ['③', 'ぬげない。のりのような もので くっついて いるから']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(turtleSide(t), { s: 0.42 }), t, cue(0) + 0.6, 1660, 330);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ろっこつが こうらに なる
SCENES.push({
  id: 'ribs',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    const HX = 470, HY = 520;
    out += pop(humanFront(t, { bones: prog(t, c0 + 1.2, 0.8) }), t, c0 + 0.2, HX, HY, { s: 1.05 });
    out += g(ctext(HX, 800, 'ひと', { size: 50, w: 900 }), { o: prog(t, c0 + 0.6, 0.3) });
    out += tag(HX + 108, HY - 60, 880, 250, 'ろっこつ', win(t, mid(0, 0.6), c2 - 0.2, 0.3), { col: TU.rib, size: 54 });
    out += tag(HX, HY + 150, 880, 700, 'せぼね', win(t, c1 + 0.6, c2 - 0.2, 0.3), { col: TU.boneDk, size: 46 });
    const ar = win(t, mid(1, 0.4), c2 - 0.2, 0.3);
    out += g(`<path d="M ${HX + 30} ${HY - 190} Q ${HX + 190} ${HY - 200} ${HX + 176} ${HY - 40}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/><path d="M ${HX - 30} ${HY - 190} Q ${HX - 190} ${HY - 200} ${HX - 176} ${HY - 40}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/>`, { o: ar });
    out += pop(badge('むねを かこむ', { fill: C.red, size: 46, pad: 38 }), t, mid(1, 0.5), 900, 400, { end: c2 - 0.2 });
    // カメ
    const TX = 1340, TY = 470, tk = prog(t, c2 - 0.2, 0.5);
    if (tk > 0) {
      const rk = eio(prog(t, mid(2, 0.42), 2.6)), sh = prog(t, c3 + 0.4, 1.6);
      out += g(topBody() + `<ellipse rx="262" ry="198" fill="#eef2d6" stroke="${TU.shellDk}" stroke-width="6"/>` + topBones(rk) + topShell(sh * 0.55, sh), { x: TX, y: TY, s: 1.1, o: tk });
      out += g(ctext(TX, 800, 'カメ（うえから）', { size: 50, w: 900 }), { o: tk });
      out += g(arrow2(TX - 40, TY - 60, TX - 40, TY - 190, C.red, 12) + arrow2(TX - 40, TY + 60, TX - 40, TY + 190, C.red, 12), { o: win(t, mid(2, 0.42), c3 - 0.2, 0.3) });
      out += tag(TX + 150, TY - 110, TX - 60, 160, 'よこに ひろがる ろっこつ', win(t, mid(2, 0.55), c3 - 0.2, 0.3), { col: TU.rib, size: 44 });
      out += pop(badge('こうらの いちぶに なる', { fill: TU.shellDk, size: 50, pad: 40 }), t, mid(3, 0.5), TX, 150);
    }
    return out;
  },
});

// 4. こうらと ほねは ひとつ
SCENES.push({
  id: 'one',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = roomBg() + topBadge();
    const TX = 720, TY = 500, S = 1.25;
    const see = eio(prog(t, c0 + 0.4, 1.2));
    const lift = eio(Math.min(prog(t, c2 + 0.8, 1.4), 1 - prog(t, cueE(2) + 0.2, 1.0)));
    out += g(topBody() + `<ellipse rx="258" ry="194" fill="#eef2d6" stroke="${TU.skinDk}" stroke-width="6"/>`, { x: TX, y: TY, s: S });
    const glow = win(t, c1 + 0.4, c2 - 0.2, 0.3);
    out += g((glow > 0 ? `<ellipse rx="286" ry="221" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 14" opacity="${F1(glow * (0.6 + 0.4 * Math.sin(t * 5)))}"/>` : '') + `<ellipse rx="262" ry="198" fill="#f7f4e4" opacity="${F1(lift)}"/>` + topBones(1) + topShell(lerp(1, 0.4, see), 1), { x: TX - lift * 260, y: TY - lift * 90, s: S, r: lift * -8 });
    out += g(ctext(TX, 110, 'うえから みた ところ', { size: 38, w: 900, fill: C.muted }), { o: 1 - lift });
    out += tag(TX - 170 * S, TY, 1500, 250, 'せぼね', win(t, mid(0, 0.3), c1 - 0.2, 0.3), { col: TU.boneDk, size: 52 });
    out += tag(TX + 90 * S, TY - 120 * S, 1500, 400, 'ひらたい ろっこつ', win(t, mid(0, 0.55), c1 - 0.2, 0.3), { col: TU.rib, size: 48 });
    out += pop(card(560, 330) + ctext(0, -96, 'こうら', { size: 50, w: 900, fill: TU.shellDk }) + ctext(0, -30, '＋ せぼね', { size: 50, w: 900, fill: TU.boneDk }) + ctext(0, 36, '＋ ろっこつ', { size: 50, w: 900, fill: TU.rib }) + ctext(0, 110, '＝ ひとつ', { size: 58, w: 900, fill: C.red }), t, c1 + 0.5, 1520, 380, { end: c2 - 0.2 });
    out += g(cross(TX + 120, TY + 40, 1.5), { o: win(t, c2 + 2.2, cueE(2) + 0.2, 0.25) });
    out += pop(badge('ほねまで はずれて しまう', { fill: C.red, size: 48, pad: 40 }), t, mid(2, 0.55), 1420, 330, { end: cue(3) - 0.2 });
    out += kidShow('K', t, 1640, 800, { s: 0.7, start: cue(3) - 1.3, n: 0, side: 'left', end: c4 + 0.6 });
    out += pop(card(600, 300) + ctext(0, -64, 'きて いる いえ では なく', { size: 40, w: 900, fill: C.muted }) + ctext(0, 36, 'からだの ほね そのもの', { size: 48, w: 900, fill: TU.shellDk }), t, c4 + 1.0, 1570, 300);
    return out;
  },
});

// 5. かたの ほねは うちがわ
SCENES.push({
  id: 'shoulder',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const AX = 500, BX = 1400, Y = 480;
    // はじめ：よこむきの カメと かたの ばしょ
    const iO = 1 - prog(t, c1 - 0.5, 0.4);
    if (iO > 0) {
      out += g(g(turtleSide(t), { x: 900, y: 680, s: 1.4 }) + `<circle cx="1050" cy="530" r="${F1(70 + Math.sin(t * 4) * 5)}" fill="none" stroke="${C.red}" stroke-width="10" opacity="${prog(t, mid(0, 0.6), 0.3)}"/>` + tag(1100, 480, 1420, 300, 'かたの ほね？', prog(t, mid(0, 0.65), 0.3), { col: C.red, size: 54 }), { o: iO });
    }
    const pO = prog(t, c1 - 0.2, 0.4);
    if (pO > 0) {
      out += g(ctext(960, 130, 'からだを わぎりに して、せなかを うえに した ず', { size: 38, w: 900, fill: C.muted }), { o: pO });
      out += g(card(800, 640) + g(xsHuman(), { y: -20, s: 1.05 }) + ctext(0, 250, 'ひと', { size: 50, w: 900 }), { x: AX, y: Y, o: pO });
      out += tag(AX + 120, Y - 138, AX + 150, Y - 280, 'かたの ほねが そとがわ', win(t, mid(1, 0.3), 1e9, 0.3), { col: TU.scap, size: 42 });
      const tO = prog(t, c2 - 0.1, 0.4);
      out += g(card(800, 640) + g(xsTurtle(1), { y: -10, s: 1.05 }) + ctext(0, 250, 'カメ', { size: 50, w: 900 }), { x: BX, y: Y, o: tO });
      out += tag(BX + 146, Y - 10, BX + 60, Y + 130, 'かたの ほねが うちがわ', win(t, mid(2, 0.25), 1e9, 0.3), { col: TU.scap, size: 42 });
      out += tag(BX - 190, Y - 150, BX - 150, Y - 280, 'ろっこつ', win(t, mid(2, 0.25), 1e9, 0.3), { col: TU.rib, size: 42 });
      out += tag(AX - 160, Y - 20, AX - 150, Y + 130, 'ろっこつ', win(t, mid(1, 0.3), 1e9, 0.3), { col: TU.rib, size: 42 });
      out += pop(`<circle r="92" fill="${C.red}"/>` + ctext(0, 2, 'ぎゃく！', { size: 44, w: 900, fill: '#fff' }), t, mid(2, 0.68), 950, 470);
    }
    return out;
  },
});

// 6. たまごの なかで いれかわる
const egg = () => `<ellipse rx="150" ry="120" fill="#fffdf6" stroke="#cfc6ad" stroke-width="7"/><ellipse cx="-50" cy="-50" rx="40" ry="22" fill="#fff" opacity="0.8" transform="rotate(-30 -50 -50)"/>`;
SCENES.push({
  id: 'embryo',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = roomBg() + topBadge();
    // 100ねんの なぞ
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) out += g(g(xsTurtle(1), { x: 960, y: 470, s: 0.9 }) + [[520, 330, 150, -12], [1420, 300, 170, 10], [1380, 620, 120, 8]].map(([x, y, sz, r], i) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre }), { x, y: y + Math.sin(t * 3 + i) * 6, r })).join('') + pop(badge('100ねん いじょうの なぞ', { fill: C.ink, size: 54, pad: 44 }), t, c0 + 0.8, 960, 760), { o: aO });
    // たまご
    const bO = win(t, c1 - 0.2, c2 - 0.2, 0.4);
    if (bO > 0) {
      const zk = eio(prog(t, mid(1, 0.5), 1.0));
      out += g(g(egg(), { x: 600, y: 480, s: 1.5 }) + g(`<ellipse rx="70" ry="50" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="5"/><circle cx="74" cy="-10" r="30" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="5"/><circle cx="84" cy="-16" r="5" fill="${C.ink}"/>`, { x: 590, y: 500, s: 0.9 + 0.03 * Math.sin(t * 3) }) +
        ctext(600, 740, 'たまごの なかの スッポンの あかちゃん', { size: 42, w: 900 }) + g(g(lensIcon(), { s: 1.5 }), { x: lerp(1500, 980, zk), y: lerp(330, 420, zk) }) + pop(badge('そだつ とちゅうを しらべる', { fill: C.accent, size: 46, pad: 38 }), t, mid(1, 0.55), 1380, 640), { o: bO });
    }
    // わぎりの ず が かわって いく
    const cO = prog(t, c2 - 0.1, 0.4);
    if (cO > 0) {
      const k = eio(prog(t, c3 + 0.6, cueE(4) - c3 - 1.0));
      const X = 760, Y = 480;
      out += g(ctext(X, 130, 'あかちゃんの からだを わぎりに した ず', { size: 38, w: 900, fill: C.muted }) + g(xsTurtle(k), { x: X, y: Y, s: 1.45 }), { o: cO });
      const sx = X + lerp(156, 138, k) * 1.45, sy = Y + lerp(-30, -10, k) * 1.45;
      out += tag(sx, sy, 1500, 330, 'かたの ほね', cO * prog(t, mid(2, 0.3), 0.3), { col: TU.scap, size: 48 });
      out += tag(X - lerp(70, 190, k) * 1.45, Y + lerp(-118, -128, k) * 1.45, 240, 210, 'ろっこつ', cO * prog(t, mid(2, 0.3), 0.3), { col: TU.rib, size: 48 });
      out += pop(badge('はじめは そとがわ', { fill: TU.scap, size: 46, pad: 38 }), t, mid(2, 0.6), 1500, 480, { end: c3 - 0.2 });
      out += g(arrow2(X + 150, Y - 250, X + 330, Y - 230, TU.rib, 14) + arrow2(X - 150, Y - 250, X - 330, Y - 230, TU.rib, 14), { o: win(t, c3 + 0.5, c4 - 0.2, 0.3) });
      out += pop(badge('おうぎのように ひろがる', { fill: TU.rib, size: 46, pad: 38 }), t, c3 + 0.8, 1500, 480, { end: c4 - 0.2 });
      out += pop(badge('ろっこつの したに', { fill: C.red, size: 50, pad: 40 }), t, mid(4, 0.45), 760, 780);
    }
    out += kidShow('B', t, 1640, 834, { s: 0.55, start: cue(5) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. いきの しかた
SCENES.push({
  id: 'breath',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const b = 0.5 - 0.5 * Math.cos(t * 2.2);
    out += pop(humanFront(t, { bones: 1, b, lungs: 1 }), t, c0 + 0.2, 430, 540, { s: 0.95 });
    out += g(ctext(430, 800, 'ひと', { size: 48, w: 900 }), { o: prog(t, c0 + 0.5, 0.3) });
    out += g(arrow2(580, 500, 640 + b * 20, 500, TU.rib, 12) + arrow2(280, 500, 220 - b * 20, 500, TU.rib, 12), { o: win(t, mid(0, 0.3), 1e9, 0.3) });
    out += pop(badge('ろっこつが うごく', { fill: TU.rib, size: 44, pad: 36 }), t, mid(0, 0.4), 430, 170);
    const tO = prog(t, c1 - 0.1, 0.4);
    if (tO > 0) {
      const cut = prog(t, c2 + 0.3, 0.6), TX = 1320, TY = 640, S = 1.5;
      out += g(g(turtleSide(t, { cut: false }), { o: 1 - cut }) + (cut > 0 ? g(turtleSide(t, { cut: true, lung: b }), { o: cut }) : ''), { x: TX, y: TY, s: S, o: tO });
      out += g(ctext(TX, 800, 'カメ', { size: 48, w: 900 }), { o: tO });
      out += pop(badge('こうらは うごかない', { fill: TU.shellDk, size: 44, pad: 36 }), t, mid(1, 0.45), TX, 170);
      out += tag(TX + (138 - (1 - b) * 22) * S, TY - 76 * S, 1700, 330, 'きんにく', win(t, mid(2, 0.3), 1e9, 0.3), { col: '#c9731c', size: 44 });
      out += tag(TX - 30, TY - 140 * S, 960, 330, 'はい', win(t, mid(2, 0.6), 1e9, 0.3), { col: TU.lungDk, size: 44 });
    }
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -590, L1 = 'ぬげない。こうらは、カメの からだの ほねだから', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const see = eio(prog(t, 2.6, 1.6));
      a += pop(g(topBody() + `<ellipse rx="258" ry="194" fill="#eef2d6"/>` + topBones(1) + topShell(lerp(1, 0.35, see), 1), { s: 0.68 }), t, 1.8, 960, 610);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'いけや すいぞくかんの カメを よこから みる', cue(1)],
        [dot(C.accent), 'こうらの ふちの どこから あたまと あしが でる？', cue(2)],
        [dot(C.ochre), 'カタツムリの からも、からだの いちぶ', cue(3)],
        [dot(C.redUi), 'せおって いる ものは、かりもの？ からだの いちぶ？', cue(4)],
        [dot(C.blueUi), 'おどろかせないで、そっと みる', cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 310 + i * 98); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: TU.sky });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + `<rect x="-280" y="110" width="560" height="150" fill="${TU.water}"/><rect x="-280" y="232" width="560" height="28" rx="14" fill="${TU.water}"/>` + g(turtleSide(t), { x: -30, y: 130, s: 0.85 }) + ctext(0, -200, 'よこから', { size: 42, w: 900, fill: C.blueUi }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const pu = 6 * Math.sin(t * 4);
        b += g(cd() + g(turtleSide(t), { x: -40, y: 110, s: 0.85 }) + `<circle cx="140" cy="42" r="${F1(50 + pu)}" fill="none" stroke="${C.red}" stroke-width="8"/><circle cx="-135" cy="134" r="${F1(40 + pu)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${prog(t, cue(2) + 1.2, 0.3)}"/><circle cx="55" cy="134" r="${F1(40 + pu)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${prog(t, cue(2) + 1.2, 0.3)}"/>` + ctext(0, 210, 'どこから でて いる？', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(W, H, { fill: '#eef5e2' }) + g(snail(), { x: -20, y: 130, s: 0.95 }) + ctext(0, 204, 'うまれた ときから もって いる', { size: 34, w: 900, fill: C.accent }), { x: PX, y: PY, o: p3 });
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) b += g(card(W, H, { fill: '#eef5e2' }) + g(turtleSide(t), { x: -130, y: 20, s: 0.5 }) + g(snail(), { x: 140, y: 20, s: 0.55 }) + ctext(0, 110, 'かりもの？', { size: 44, w: 900, fill: C.muted }) + ctext(0, 184, 'からだの いちぶ？', { size: 44, w: 900, fill: C.accent }) + g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre }), { x: 0, y: -190 + Math.sin(t * 3) * 6 }), { x: PX, y: PY, o: p4 });
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) b += g(cd() + `<rect x="-280" y="110" width="560" height="150" fill="${TU.water}"/><rect x="-280" y="232" width="560" height="28" rx="14" fill="${TU.water}"/>` + g(turtleSide(t, { blink: (t % 3) > 2.8 }), { x: -30, y: 130, s: 0.85 }) + ctext(0, -196, 'そっと…', { size: 50, w: 900, fill: C.blueUi }), { x: PX, y: PY, o: p5 });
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
    const pg = 'くわしくは サイトの「カメは こうらを ぬげるの？」へ ／ 出典は 概要欄に';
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
