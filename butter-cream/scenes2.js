// ---------- バター の道具 ----------
const BT = {
  room: '#fdf1dc', counter: '#e7cfa6', counterDk: '#bf9f6f', cream: '#fffdf2', creamSh: '#e6dcc0', milk: '#f6f1e2', milkDk: '#d8cfb6',
  fat: '#fff0bd', fatDk: '#e8b63a', mem: '#e2813a', butter: '#f8d24e', butterDk: '#cf9a1c', glass: '#eaf5f8', glassDk: '#4d8fb0',
  air: '#ffffff', airDk: '#7fb6d6', water: '#d9eaf3', lid: '#e0624d', lidDk: '#a83f2f', skin: '#f6cfa8', skinDk: '#d9a273', grass: '#57a84a', grassDk: '#2f7a34',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const roomBg = () => `<rect width="1920" height="1080" fill="${BT.room}"/>`;
const counter = (y = 760) => `<rect y="${y}" width="1920" height="${1080 - y}" fill="${BT.counter}"/><rect y="${y}" width="1920" height="12" fill="${BT.counterDk}" opacity="0.6"/>`;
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
const ramp = (t, segs) => { let v = segs[0][2]; for (const [a, b, v0, v1] of segs) if (t >= a) v = lerp(v0, v1, eio(prog(t, a, b - a))); return v; };

// ---- いれもの（げんてん＝そこの まんなか） ----
const jarG = (id, inner) => `<clipPath id="${id}"><rect x="-104" y="-294" width="208" height="288" rx="24"/></clipPath>` +
  `<rect x="-110" y="-300" width="220" height="300" rx="30" fill="${BT.glass}"/><g clip-path="url(#${id})">${inner}</g>` +
  `<rect x="-110" y="-300" width="220" height="300" rx="30" fill="none" stroke="${BT.glassDk}" stroke-width="8"/>` +
  `<path d="M -84 -262 L -84 -90" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.7"/>` +
  `<rect x="-90" y="-350" width="180" height="56" rx="12" fill="${BT.lid}" stroke="${BT.lidDk}" stroke-width="6"/>`;
// なかみ：クリーム（lv=たかさ 0〜1、w=なみ）
const creamIn = (lv = 0.5, w = 0, ph = 0) => { const y = -288 * lv; return `<path d="M -110 ${F1(y + Math.sin(ph) * w)} Q -55 ${F1(y - Math.cos(ph) * w * 1.6)} 0 ${F1(y + Math.sin(ph + 1) * w)} T 110 ${F1(y - Math.sin(ph) * w)} L 110 0 L -110 0 Z" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="6"/>`; };
// なかみ：ふわふわの あわ
const foamIn = (lv = 0.85) => { const y = -288 * lv; let s = `<rect x="-110" y="${F1(y)}" width="220" height="${F1(-y)}" fill="${BT.cream}"/>`;
  [-88, -44, 0, 44, 88].forEach((x, i) => { s += `<circle cx="${x}" cy="${F1(y + (i % 2) * 6)}" r="30" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="5"/>`; });
  s += `<rect x="-110" y="${F1(y + 8)}" width="220" height="${F1(-y)}" fill="${BT.cream}"/>`;
  [[-60, 0.3, 13], [10, 0.5, 10], [56, 0.25, 15], [-20, 0.72, 12], [66, 0.7, 9], [-74, 0.8, 8]].forEach(([x, f, r]) => { s += `<circle cx="${x}" cy="${F1(y * (1 - f))}" r="${r}" fill="none" stroke="${BT.creamSh}" stroke-width="4"/>`; });
  return s; };
// なかみ：きいろい かたまりと しろい えき（k=0 ばらばらの つぶ → 1 ひとかたまり）
const GR = [[-52, -52, 30], [0, -40, 34], [50, -50, 30], [-30, -92, 30], [26, -96, 32], [-4, -134, 26], [-66, -98, 22], [66, -92, 22]];
const GR0 = [[-70, -40], [-10, -150], [64, -60], [-56, -190], [40, -210], [0, -90], [-78, -120], [74, -150]];
const butterIn = (k = 1, t = 0) => { let s = `<rect x="-110" y="-120" width="220" height="120" fill="${BT.milk}"/><line x1="-110" y1="-120" x2="110" y2="-120" stroke="${BT.milkDk}" stroke-width="6"/>`;
  const P = GR.map(([x, y, r], i) => [lerp(GR0[i][0] + Math.sin(t * 2 + i) * 6 * (1 - k), x, k), lerp(GR0[i][1] * 0.52 - 14, y, k), r]);
  P.forEach(([x, y, r]) => { s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r + 5}" fill="${BT.butterDk}"/>`; });
  P.forEach(([x, y, r]) => { s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r}" fill="${BT.butter}"/>`; });
  P.forEach(([x, y, r]) => { s += `<circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.35)}" r="${F1(r * 0.22)}" fill="#fff" opacity="0.6"/>`; });
  return s; };
// ---- おおきくして みた ところ ----
const zoomView = (id, cx, cy, R, inner) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${R}" fill="${BT.water}"/><g clip-path="url(#${id})"><g transform="translate(${cx} ${cy})">${inner}</g></g><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${BT.glassDk}" stroke-width="14"/>`;
const glob = (x, y, r, mem = 1, dash = 0, fill = BT.fat) => `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${fill}"/>` +
  (mem > 0 ? `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="none" stroke="${BT.mem}" stroke-width="${F1(r * 0.2)}" opacity="${F1(mem)}"${dash > 0 ? ` stroke-dasharray="${F1(r * (1.2 - dash * 0.8))} ${F1(r * dash * 0.9)}"` : ''}/>` : '') +
  `<circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.32)}" r="${F1(r * 0.2)}" fill="#fff" opacity="0.75"/>`;
const GP = [[-210, -150], [-90, -205], [40, -190], [170, -150], [-235, -20], [-120, -60], [10, -70], [135, -30], [240, 20], [-200, 110], [-70, 70], [60, 60], [175, 125], [-110, 205], [20, 190], [125, 235]];
const GRr = i => 30 + rnd(i, 4) * 9;
const drift = (i, t, a = 1) => [GP[i][0] + Math.sin(t * 0.8 + i * 1.3) * 10 * a, GP[i][1] + Math.cos(t * 0.7 + i * 2.1) * 8 * a];
// あわと、そのまわりに ならぶ つぶ
const AB = [[-125, -85, 100], [120, 55, 108], [-105, 200, 58]];
const AOF = [[0, 6], [6, 7], [13, 3]];
const onBub = i => { const b = i < 6 ? 0 : i < 13 ? 1 : 2, [cx, cy, R] = AB[b], [i0, n] = AOF[b], a = (i - i0) / n * Math.PI * 2 + b * 0.5 + 0.3, rr = R + 20; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; };
const airBub = (x, y, r, o = 1) => r < 2 ? '' : `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${BT.air}" stroke="${BT.airDk}" stroke-width="7" opacity="${F1(o)}"/><path d="M ${F1(x - r * 0.6)} ${F1(y - r * 0.2)} A ${F1(r * 0.65)} ${F1(r * 0.65)} 0 0 1 ${F1(x - r * 0.15)} ${F1(y - r * 0.62)}" fill="none" stroke="${BT.airDk}" stroke-width="6" stroke-linecap="round" opacity="${F1(o * 0.5)}"/>`;
// くっついた かたまり
const CL = [[-93, -93], [-31, -93], [31, -93], [93, -93], [-124, -39], [-62, -39], [0, -39], [62, -39], [124, -39], [-93, 15], [-31, 15], [31, 15], [93, 15], [-62, 69], [0, 69], [62, 69]];
// おおきな つぶ 1こ（crack=まくの さけめ、leak=もれた あぶら、cryst=けっしょう、poke=つきやぶる、dots=きいろの もと）
const CRY = [[-0.45, -0.3, 30, 0.3], [-0.1, 0.42, -40, 0.34], [-0.5, 0.25, 80, 0.24], [0.1, -0.5, -15, 0.3], [0.05, -0.02, 55, 0.26]];
const crystal = (x, y, a, l, s = 1) => g(`<path d="M ${F1(-l)} 0 L 0 ${F1(-l * 0.3)} L ${F1(l)} 0 L 0 ${F1(l * 0.3)} Z" fill="#fff" stroke="${BT.airDk}" stroke-width="5" stroke-linejoin="round"/>`, { x, y, r: a, s: Math.max(s, 0.001), o: Math.min(1, s * 2) });
function bigGlob(R, { crack = 0, leak = 0, cryst = 0, poke = 0, dots = 0 } = {}) {
  let s = '';
  if (leak > 0) s += `<ellipse cx="${F1(R + leak * 46)}" cy="${F1(leak * 14)}" rx="${F1(leak * 74)}" ry="${F1(leak * 46)}" fill="${BT.fat}" stroke="${BT.fatDk}" stroke-width="4"/>`;
  s += `<circle r="${R}" fill="${BT.fat}"/><circle cx="${F1(-R * 0.34)}" cy="${F1(-R * 0.4)}" r="${F1(R * 0.16)}" fill="#fff" opacity="0.7"/>`;
  if (dots > 0) for (let i = 0; i < 14; i++) { const a = rnd(i, 1) * 6.283, d = Math.sqrt(rnd(i, 2)) * R * 0.74; s += `<circle cx="${F1(Math.cos(a) * d)}" cy="${F1(Math.sin(a) * d)}" r="${F1(R * 0.085)}" fill="${BT.butterDk}" opacity="${F1(clamp(dots * 14 - i))}"/>`; }
  if (cryst > 0) CRY.forEach(([x, y, a, l], i) => { s += crystal(x * R, y * R, a, l * R, back(clamp(cryst * 5 - i))); });
  const gp = crack * 0.42;
  s += gp <= 0 ? `<circle r="${R}" fill="none" stroke="${BT.mem}" stroke-width="${F1(R * 0.11)}"/>` :
    `<path d="M ${F1(R * Math.cos(gp))} ${F1(R * Math.sin(gp))} A ${R} ${R} 0 1 1 ${F1(R * Math.cos(gp))} ${F1(-R * Math.sin(gp))}" fill="none" stroke="${BT.mem}" stroke-width="${F1(R * 0.11)}" stroke-linecap="round"/>`;
  if (poke > 0 || cryst >= 1) s += crystal(R * lerp(0.5, 0.98, poke), 0, 0, R * 0.34, cryst >= 1 || poke > 0 ? 1 : 0);
  return s;
}
// て（いれものを もつ）
const holdHand = (sd) => `<g transform="scale(${sd} 1)"><ellipse cx="128" cy="-150" rx="40" ry="74" fill="${BT.skin}" stroke="${BT.skinDk}" stroke-width="5"/>` + [-196, -166, -136, -106].map(y => `<rect x="62" y="${y}" width="66" height="26" rx="13" fill="${BT.skin}" stroke="${BT.skinDk}" stroke-width="4"/>`).join('') + `</g>`;
// だいず
const soy = (s = 1) => `<g transform="scale(${s})"><ellipse rx="44" ry="38" fill="#ecd9a0" stroke="#b79a52" stroke-width="5"/><ellipse cx="6" cy="2" rx="6" ry="13" fill="#8a6a34"/><ellipse cx="-16" cy="-14" rx="9" ry="6" fill="#fff" opacity="0.6"/></g>`;
// うし（ひだりむき。げんてん＝あしもと）
const cow = (t, munch = 0) => { const hd = Math.sin(t * 7) * 5 * munch, ink = '#3a332c';
  let s = [[-92, 0], [-52, 0], [92, 0], [130, 0]].map(([x]) => `<rect x="${x - 14}" y="-96" width="28" height="92" rx="10" fill="#fff" stroke="${ink}" stroke-width="6"/><rect x="${x - 15}" y="-18" width="30" height="18" rx="6" fill="${ink}"/>`).join('');
  s += `<path d="M 168 -196 Q 214 -170 200 -96" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="-90" r="11" fill="${ink}"/>`;
  s += `<ellipse cx="92" cy="-78" rx="30" ry="20" fill="#f5b9b0" stroke="${ink}" stroke-width="5"/>`;
  s += `<ellipse cx="20" cy="-160" rx="158" ry="84" fill="#fff" stroke="${ink}" stroke-width="6"/><path d="M -30 -236 Q 30 -210 10 -160 Q -30 -130 -70 -170 Q -80 -220 -30 -236 Z" fill="${ink}"/><path d="M 110 -200 Q 160 -190 150 -140 Q 110 -120 90 -160 Z" fill="${ink}"/>`;
  s += `<g transform="translate(-150 ${F1(-110 + hd)}) rotate(-28)"><path d="M 30 -46 L 50 -76 L 12 -50 Z" fill="#e9dfc8" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="46" cy="-30" rx="24" ry="13" fill="#fff" stroke="${ink}" stroke-width="5" transform="rotate(-30 46 -30)"/><ellipse cx="0" cy="0" rx="70" ry="48" fill="#fff" stroke="${ink}" stroke-width="6"/><path d="M 20 -44 Q 56 -30 50 10 Q 20 20 6 -10 Z" fill="${ink}"/><ellipse cx="-46" cy="8" rx="32" ry="30" fill="#f5c4bb" stroke="${ink}" stroke-width="5"/><circle cx="-56" cy="2" r="5" fill="${ink}"/><circle cx="-38" cy="-2" r="5" fill="${ink}"/><circle cx="6" cy="-10" r="8" fill="${ink}"/></g>`;
  return s; };
const grassTuft = (x, y, s = 1, sway = 0) => `<g transform="translate(${x} ${y}) scale(${s})">` + [-40, -22, -6, 12, 30].map((dx, i) => `<path d="M ${dx} 0 Q ${F1(dx + (i - 2) * 6 + sway)} -40 ${F1(dx + (i - 2) * 12 + sway * 2)} ${-60 - (i % 2) * 22}" fill="none" stroke="${i % 2 ? BT.grass : BT.grassDk}" stroke-width="11" stroke-linecap="round"/>`).join('') + `</g>`;
// ペットボトル（げんてん＝そこの まんなか）
const petG = (id, inner) => `<clipPath id="${id}"><path d="M -64 -6 L -64 -250 Q -64 -290 -30 -310 L 30 -310 Q 64 -290 64 -250 L 64 -6 Z"/></clipPath>` +
  `<path d="M -70 0 L -70 -252 Q -70 -296 -30 -318 L -30 -350 L 30 -350 L 30 -318 Q 70 -296 70 -252 L 70 0 Z" fill="${BT.glass}"/><g clip-path="url(#${id})">${inner}</g>` +
  `<path d="M -70 0 L -70 -252 Q -70 -296 -30 -318 L -30 -350 L 30 -350 L 30 -318 Q 70 -296 70 -252 L 70 0 Z" fill="none" stroke="${BT.glassDk}" stroke-width="7" stroke-linejoin="round"/><rect x="-36" y="-384" width="72" height="40" rx="8" fill="${BT.lid}" stroke="${BT.lidDk}" stroke-width="5"/>`;
const petCream = (lv = 0.5) => `<rect x="-70" y="${F1(-310 * lv)}" width="140" height="${F1(310 * lv)}" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="5"/>`;
const petButter = () => `<rect x="-70" y="-90" width="140" height="90" fill="${BT.milk}" stroke="${BT.milkDk}" stroke-width="5"/>` + [[-26, -40, 26], [20, -44, 28], [-4, -84, 26], [34, -86, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${BT.butterDk}"/>`).join('') + [[-26, -40, 26], [20, -44, 28], [-4, -84, 26], [34, -86, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BT.butter}"/>`).join('');
const shakeTxt = (x, y, str, o, r = -10, col = C.ochre, size = 80) => g(text(0, 0, str, { size, w: 900, fill: col, extra: `stroke="${BT.room}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x, y, r, o });

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = roomBg() + counter(760);
    const JX = 860, JY = 720;
    const sh = Math.min(prog(t, mid(0, 0.45), 0.5), 1 - prog(t, mid(1, 0.6), 1.2));
    const ph = t * 19, dy = Math.sin(ph) * 34 * sh - 70 * eio(Math.min(prog(t, mid(0, 0.3), 0.6), 1 - prog(t, mid(1, 0.75), 1.0))), rot = Math.cos(ph) * 7 * sh;
    const kb = prog(t, mid(1, 0.25), 1.4);
    const inner = kb <= 0 ? creamIn(0.5, 16 * sh, ph) : kb >= 1 ? butterIn(1, t) : creamIn(0.5, 16 * sh, ph) + g(butterIn(lerp(0.2, 1, kb), t), { o: kb });
    const hO = Math.min(prog(t, mid(0, 0.25), 0.4), 1 - prog(t, mid(1, 0.8), 0.6));
    out += g(jarG('jh', inner) + g(holdHand(1) + holdHand(-1), { o: hO }), { x: JX, y: JY + dy, r: rot, s: 1.3 });
    out += shakeTxt(1300, 300, 'しゃか', win(t, mid(0, 0.5), c1 + 0.8, 0.25) * (0.6 + 0.4 * Math.sin(t * 9)));
    out += shakeTxt(420, 400, 'しゃか', win(t, mid(0, 0.62), c1 + 0.8, 0.25) * (0.6 + 0.4 * Math.cos(t * 9)), 10);
    out += tag(JX + 40, JY - 130, 1360, 330, 'きいろっぽい かたまり', win(t, mid(1, 0.75), c3 - 0.2, 0.3), { col: BT.butterDk, size: 46 });
    out += kidShow('S', t, 1640, 834, { s: 0.55, start: cue(2) - 1.3, n: 0, look: [-6, -2], side: 'left' });
    [[380, 300, 120, -12], [1250, 250, 130, 10], [560, 520, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${BT.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なまクリームを ふると、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${BT.butterDk}">バター</tspan>に なるの？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(jarG('jt1', creamIn(0.5)), { x: -210, s: 0.62 }) + arrow2(-90, -100, 70, -100, C.ochre, 14) + g(jarG('jt2', butterIn(1)), { x: 210, s: 0.62 }), t, t0 + 1.8, 960, 850);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして バターに なるのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'ふると、くうきが たくさん はいって、かたまるから'], ['②', 'ふると、なかの みずが、すこしずつ なくなるから'], ['③', 'なかに ある、あぶらの ちいさな つぶが、くっつくから']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(jarG('jg', butterIn(1)), { s: 0.5 }), t, cue(0) + 0.6, 1680, 330);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// おおきくした ずの おきば
const ZX = 760, ZY = 470, ZR = 310, SJX = 200, SJY = 640;
const sideJar = (id, inner, o = 1) => g(jarG(id, inner), { x: SJX, y: SJY, s: 0.8, o }) +
  g(`<path d="M ${SJX + 60} ${SJY - 250} L ${ZX - ZR * 0.72} ${ZY - ZR * 0.7} M ${SJX + 60} ${SJY - 60} L ${ZX - ZR * 0.72} ${ZY + ZR * 0.7}" stroke="${BT.glassDk}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round" fill="none"/>`, { o });
const zoomCap = (str, o = 1) => g(ctext(ZX, 126, str, { size: 38, w: 900, fill: C.muted }), { o });

// 3. あぶらの つぶと まく
SCENES.push({
  id: 'tsubu',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const zk = eo(prog(t, c0 + 0.8, 0.9));
    out += sideJar('js', creamIn(0.5), 1);
    let inner = '';
    const bp = Math.abs(Math.sin(Math.max(0, t - c2 - 0.6) * 2.4)) * 30 * prog(t, c2 + 0.6, 0.3);
    GP.forEach((p, i) => { let [x, y] = drift(i, t); if (i === 5) x += bp; if (i === 6) x -= bp; const k = back(prog(t, mid(0, 0.4) + i * 0.08, 0.4)); inner += glob(x, y, GRr(i) * Math.max(k, 0.001), prog(t, mid(0, 0.4) + i * 0.08, 0.3)); });
    // ぶつかった しるし
    const hit = bp > 26 ? 1 : 0;
    if (hit) inner += `<path d="M -55 -130 L -55 -160 M -80 -122 L -96 -146 M -30 -122 L -14 -146" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`;
    out += g(zoomView('zs', ZX, ZY, ZR, inner), { o: zk });
    out += zoomCap('うんと おおきく して みた ところ', prog(t, c0 + 1.4, 0.4));
    out += tag(ZX + GP[7][0], ZY + GP[7][1], 1470, 300, 'あぶらの つぶ', win(t, mid(0, 0.55), c1 - 0.2, 0.3), { col: BT.butterDk, size: 50 });
    // まくの アップ
    const mO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
    if (mO > 0) out += g(card(560, 520) + g(bigGlob(150), { y: -30 }) + g(`<circle r="150" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 12" opacity="${F1(0.5 + 0.5 * Math.sin(t * 5))}"/>`, { y: -30, s: 1.12 }) + ctext(0, 200, 'うすい まく', { size: 52, w: 900, fill: BT.mem }), { x: 1500, y: 450, o: mO });
    out += pop(badge('ぶつかっても、すぐには くっつかない', { fill: C.accent, size: 44, pad: 36 }), t, mid(2, 0.5), 1480, 330);
    out += pop(card(620, 150) + g(glob(-60, 0, 44) + glob(60, 0, 44) + `<path d="M -14 0 L 14 0" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/><path d="M -6 -12 L -14 0 L -6 12 M 6 -12 L 14 0 L 6 12" stroke="${C.red}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { x: -170 }) + text(-40, 2, 'まくが まもる', { size: 40, w: 900, anchor: 'start', fill: BT.mem }), t, mid(2, 0.7), 1480, 520);
    return out;
  },
});

// 4. あわの まわりに つぶが あつまる
const whip = () => `<path d="M -150 20 Q -150 120 0 120 Q 150 120 150 20 Z" fill="#cfe3ee" stroke="${BT.glassDk}" stroke-width="7" stroke-linejoin="round"/>` +
  `<path d="M -138 22 Q -150 -40 -90 -44 Q -80 -100 -20 -84 Q 0 -150 30 -84 Q 90 -100 96 -40 Q 150 -36 138 22 Z" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="7" stroke-linejoin="round"/><path d="M -60 -30 Q -30 -50 0 -30 M 20 -10 Q 50 -30 80 -10" fill="none" stroke="${BT.creamSh}" stroke-width="6" stroke-linecap="round"/>`;
SCENES.push({
  id: 'foam',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    const fk = prog(t, c3, 1.0);
    const sh = win(t, c0 + 0.2, c2, 0.4), ph = t * 19;
    out += g(sideJar('jf', fk <= 0 ? creamIn(lerp(0.5, 0.72, prog(t, c0, c3 - c0)), 12 * sh, ph) : foamIn(0.86)), { y: Math.sin(ph) * 10 * sh });
    out += shakeTxt(200, 250, 'しゃか しゃか', sh * (0.6 + 0.4 * Math.sin(t * 9)), -6, C.ochre, 50);
    let inner = '';
    const bk = i => back(prog(t, c0 + 0.8 + i * 0.7, 0.6));
    AB.forEach(([x, y, r], i) => { inner += airBub(x, y, r * Math.max(0, bk(i))); });
    const mk = eio(prog(t, c1 + 0.3, 2.6));
    const link = prog(t, c2 + 0.3, 1.2);
    if (link > 0) AB.forEach(([x, y, r]) => { inner += `<circle cx="${x}" cy="${y}" r="${r + 20}" fill="none" stroke="${BT.mem}" stroke-width="16" opacity="${F1(link * 0.55)}"/>`; });
    GP.forEach((p, i) => { const [x0, y0] = drift(i, t, 1 - mk), [x1, y1] = onBub(i); inner += glob(lerp(x0, x1, mk), lerp(y0, y1, mk), lerp(GRr(i), 27, mk)); });
    out += zoomView('zf', ZX, ZY, ZR, inner);
    out += zoomCap('うんと おおきく して みた ところ');
    out += tag(ZX + AB[1][0] + 30, ZY + AB[1][1] - 20, 1480, 280, 'くうきの あわ', win(t, c0 + 1.6, c1 - 0.2, 0.3), { col: BT.glassDk, size: 50 });
    out += tag(ZX + onBub(7)[0], ZY + onBub(7)[1], 1480, 300, 'つぶが ならぶ', win(t, mid(1, 0.6), c2 - 0.2, 0.3), { col: BT.butterDk, size: 50 });
    out += pop(badge('つぶが つながる', { fill: BT.mem, size: 48, pad: 40 }), t, c2 + 0.6, 1480, 260, { end: c3 - 0.2 });
    out += pop(badge('あわが つぶれない', { fill: C.accent, size: 48, pad: 40 }), t, mid(2, 0.55), 1480, 390, { end: c3 - 0.2 });
    out += pop(card(520, 380) + g(whip(), { y: -30 }) + ctext(0, 140, 'ホイップクリーム', { size: 46, w: 900, fill: C.ink }), t, c3 + 0.4, 1400, 290);
    out += kidShow('B', t, 1700, 840, { s: 0.5, start: cue(4) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. まくが やぶれて つぶが くっつく
SCENES.push({
  id: 'break',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const sh = win(t, c0 + 0.2, cueE(2), 0.5), ph = t * 19;
    out += g(sideJar('jb', foamIn(lerp(0.86, 0.7, prog(t, c1, 6)))), { y: Math.sin(ph) * 10 * sh });
    out += shakeTxt(200, 250, 'しゃか しゃか', sh * (0.6 + 0.4 * Math.sin(t * 9)), -6, C.ochre, 50);
    let inner = '';
    // あわが こわれたり できたり
    const gone = prog(t, c2 - 0.4, 0.8);
    AB.forEach(([x, y, r], i) => { const per = 2.6, u = ((t - c0 - 0.6 + i * 0.9) % per + per) % per / per; const f = t < c0 + 0.6 ? 1 : u < 0.5 ? 1 : u < 0.56 ? 1 + (u - 0.5) * 4 : u < 0.72 ? 0 : back((u - 0.72) / 0.28);
      inner += airBub(x, y, r * f * (1 - gone));
      if (u >= 0.56 && u < 0.7 && t > c0 + 0.6 && gone < 1) for (let k = 0; k < 8; k++) { const a = k * 0.785, d = r * (0.9 + (u - 0.56) * 3); inner += `<line x1="${F1(x + Math.cos(a) * d)}" y1="${F1(y + Math.sin(a) * d)}" x2="${F1(x + Math.cos(a) * (d + 22))}" y2="${F1(y + Math.sin(a) * (d + 22))}" stroke="${BT.airDk}" stroke-width="6" stroke-linecap="round"/>`; } });
    const dk = prog(t, c1 + 0.4, 2.4), jk = eio(prog(t, c2 + 0.6, 3.6));
    const P = GP.map((p, i) => { const [x1, y1] = onBub(i), jit = (1 - jk) * 5 * prog(t, c0 + 0.6, 0.5); return [lerp(x1, CL[i][0] * 1.5, jk) + Math.sin(t * 13 + i * 2) * jit, lerp(y1, CL[i][1] * 1.5 + 20, jk) + Math.cos(t * 11 + i * 3) * jit]; });
    if (jk > 0) for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 130) inner += `<line x1="${F1(P[i][0])}" y1="${F1(P[i][1])}" x2="${F1(P[j][0])}" y2="${F1(P[j][1])}" stroke="${mix(BT.fat, BT.butter, jk * 0.5)}" stroke-width="${F1(66 * clamp((130 - d) / 30))}" stroke-linecap="round"/>`; }
    P.forEach(([x, y], i) => { inner += glob(x, y, lerp(27, 40, jk), 1 - jk * 0.45, dk, mix(BT.fat, BT.butter, jk * 0.5)); });
    out += zoomView('zb', ZX, ZY, ZR, inner);
    out += zoomCap('うんと おおきく して みた ところ');
    out += pop(badge('あわが こわれる', { fill: BT.glassDk, size: 46, pad: 38 }), t, c0 + 1.4, 1480, 260, { end: c1 - 0.2 });
    out += pop(badge('また できる', { fill: BT.glassDk, size: 46, pad: 38 }), t, mid(0, 0.6), 1480, 380, { end: c1 - 0.2 });
    // まくが やぶれる アップ
    const cO = win(t, c1 + 0.2, cueE(2) + 1.4, 0.3);
    if (cO > 0) {
      const ck = eio(prog(t, c1 + 1.0, 1.6)), lk = eio(prog(t, c2 + 0.4, 2.0));
      out += g(card(600, 540) + g(bigGlob(140, { crack: ck, leak: lk }), { x: -50, y: -40 }) +
        g(ctext(0, 200, 'まくが やぶれる', { size: 50, w: 900, fill: BT.mem }), { o: 1 - prog(t, c2 + 0.2, 0.3) }) + g(ctext(0, 200, 'あぶらが「のり」に なる', { size: 46, w: 900, fill: BT.butterDk }), { o: prog(t, c2 + 0.5, 0.3) }), { x: 1500, y: 450, o: cO });
    }
    out += tag(ZX + 130, ZY + 95, 1250, 795, 'つぶが つながって いく', prog(t, mid(2, 0.6), 0.3), { col: BT.butterDk, size: 46 });
    return out;
  },
});

// 6. バターと バターミルク
SCENES.push({
  id: 'clump',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + counter(760) + topBadge();
    const JX = 560, JY = 740, S = 1.7;
    const k = eio(prog(t, c0 + 0.6, 3.4));
    out += g(jarG('jc', butterIn(k, t)), { x: JX, y: JY, s: S });
    // だいずと くらべる
    out += pop(card(540, 360) + g(soy(1.3), { x: -120, y: -50 }) + `<circle cx="120" cy="-50" r="56" fill="${BT.butterDk}"/><circle cx="120" cy="-50" r="50" fill="${BT.butter}"/><circle cx="104" cy="-68" r="11" fill="#fff" opacity="0.6"/>` +
      ctext(-120, 50, 'だいず', { size: 40, w: 900 }) + ctext(120, 50, 'かたまり', { size: 40, w: 900, fill: BT.butterDk }) + ctext(0, 124, 'おなじ くらいの おおきさ', { size: 38, w: 900, fill: C.muted }), t, mid(0, 0.5), 1300, 360, { end: c1 - 0.2 });
    out += tag(JX + 20, JY - 100 * S, 1150, 220, 'バター', prog(t, c1 + 0.3, 0.3), { col: BT.butterDk, size: 64 });
    out += tag(JX + 80 * S, JY - 20 * S, 1150, 420, 'バターミルク', prog(t, mid(2, 0.55), 0.3), { col: C.blueUi, size: 54 });
    out += kidShow('S', t, 1760, 840, { s: 0.56, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. きいろは かくれて いた
SCENES.push({
  id: 'yellow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    // しろ → きいろ？
    const aO = win(t, c0 + 0.2, c1 - 0.2, 0.3);
    if (aO > 0) {
      out += g(g(jarG('jy1', creamIn(0.5)), { x: 520, y: 700, s: 1.2 }) + ctext(520, 780, 'しろい クリーム', { size: 46, w: 900 }) + arrow2(760, 500, 1100, 500, C.ochre, 18) +
        g(jarG('jy2', butterIn(1)), { x: 1340, y: 700, s: 1.2 }) + ctext(1340, 780, 'きいろい バター', { size: 46, w: 900, fill: BT.butterDk }), { o: aO });
      out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 930, y: 370 + Math.sin(t * 3) * 6, o: aO * prog(t, mid(0, 0.5), 0.3) });
    }
    // うしと ぼくそう
    const bO = win(t, c1 + 0.1, c2 - 0.2, 0.3);
    if (bO > 0) {
      let b = `<rect x="80" y="690" width="900" height="60" rx="30" fill="#cfe6b8"/>`;
      [160, 250, 330].forEach((x, i) => { b += grassTuft(x, 716, 1.2, Math.sin(t * 2 + i) * 4); });
      b += g(cow(t, 1), { x: 640, y: 716, s: 1.25 });
      b += ctext(250, 800, 'ぼくそう', { size: 44, w: 900, fill: BT.grassDk });
      const k2 = prog(t, mid(1, 0.45), 0.4);
      b += g(arrow2(1010, 470, 1170, 470, BT.butterDk, 16), { o: k2 });
      b += g(card(560, 520) + g(bigGlob(140, { dots: prog(t, mid(1, 0.5), 2.0) }), { y: -40 }) + ctext(0, 190, 'あぶらの つぶに はいる', { size: 42, w: 900, fill: BT.butterDk }), { x: 1500, y: 450, o: k2 });
      b += tag(300, 640, 420, 260, 'きいろの もと', prog(t, mid(1, 0.25), 0.3), { col: BT.butterDk, size: 46 });
      out += g(b, { o: bO });
    }
    // ちらばる と まとまる
    const pO = prog(t, c2 + 0.1, 0.4);
    if (pO > 0) {
      let a = card(760, 560) + `<clipPath id="yp"><rect x="-330" y="-240" width="660" height="340" rx="20"/></clipPath><rect x="-330" y="-240" width="660" height="340" rx="20" fill="${BT.water}"/><g clip-path="url(#yp)">`;
      for (let i = 0; i < 70; i++) a += `<circle cx="${F1(-320 + rnd(i, 5) * 640 + Math.sin(t + i) * 3)}" cy="${F1(-230 + rnd(i, 6) * 320)}" r="${F1(9 + rnd(i, 7) * 5)}" fill="${BT.fat}" stroke="#fff" stroke-width="3"/>`;
      // ひかりが はねかえる
      [[-220, -80, -300, -330], [-60, -20, 20, -330], [120, -100, 60, -330], [230, 0, 330, -280]].forEach(([x, y, ex, ey], i) => { const u = ((t * 0.7 + i * 0.27) % 1); const px = u < 0.5 ? lerp(x - 40, x, u * 2) : lerp(x, ex, (u - 0.5) * 2), py = u < 0.5 ? lerp(-330, y, u * 2) : lerp(y, ey, (u - 0.5) * 2);
        a += `<line x1="${F1(x - 40)}" y1="-330" x2="${x}" y2="${y}" stroke="#ffb300" stroke-width="6" opacity="0.55"/><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#ffb300" stroke-width="6" opacity="0.55"/><circle cx="${F1(px)}" cy="${F1(py)}" r="12" fill="#ffb300"/>`; });
      a += `</g>` + ctext(0, 152, 'ちいさな つぶが ちらばる', { size: 40, w: 900, fill: C.muted }) + ctext(0, 222, 'しろく みえる', { size: 52, w: 900, fill: C.ink });
      out += g(a, { x: 500, y: 460, o: pO });
      const qO = prog(t, c3 + 0.2, 0.4);
      const mk = eio(prog(t, c3 + 0.6, 2.4));
      let b = card(760, 560) + `<rect x="-330" y="-240" width="660" height="340" rx="20" fill="${BT.water}"/>`;
      for (let i = 0; i < 26; i++) { const x0 = -300 + rnd(i, 8) * 600, y0 = -220 + rnd(i, 9) * 300; b += `<circle cx="${F1(lerp(x0, 0, mk))}" cy="${F1(lerp(y0, -70, mk))}" r="${F1(lerp(13, 40, mk))}" fill="${mix(BT.fat, BT.butter, mk)}"/>`; }
      b += g(`<ellipse cx="0" cy="-70" rx="190" ry="120" fill="${BT.butter}" stroke="${BT.butterDk}" stroke-width="7"/><ellipse cx="-70" cy="-116" rx="34" ry="18" fill="#fff" opacity="0.5"/>`, { o: prog(t, c3 + 2.7, 0.5) });
      b += ctext(0, 152, 'あぶらが 1つに まとまる', { size: 40, w: 900, fill: C.muted }) + ctext(0, 222, 'きいろが みえる', { size: 52, w: 900, fill: BT.butterDk });
      out += g(b, { x: 1400, y: 460, o: qO });
      out += g(arrow2(900, 460, 1000, 460, C.ochre, 16), { o: qO });
    }
    return out;
  },
});

// 8. つめたい クリームと けっしょう
const thermo = (lv) => `<rect x="-22" y="-190" width="44" height="230" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cy="60" r="44" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cy="60" r="30" fill="${C.blue}"/><rect x="-10" y="${F1(40 - 200 * lv)}" width="20" height="${F1(200 * lv + 10)}" rx="8" fill="${C.blue}"/>` + [-150, -110, -70, -30, 10].map(y => `<line x1="30" y1="${y}" x2="48" y2="${y}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`).join('');
const snow = (s = 1) => `<g transform="scale(${s})" stroke="${C.blue}" stroke-width="9" stroke-linecap="round" fill="none">` + [0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M 0 -50 L 0 50 M -14 -36 L 0 -24 L 14 -36 M -14 36 L 0 24 L 14 36"/></g>`).join('') + `</g>`;
SCENES.push({
  id: 'cold',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + counter(760) + topBadge();
    out += pop(jarG('jk', creamIn(0.5)), t, c0 + 0.3, 330, 740, { s: 1.25 });
    out += pop(thermo(lerp(0.75, 0.2, eio(prog(t, c0 + 0.8, 1.6)))), t, c0 + 0.6, 610, 560, { s: 1.1 });
    out += pop(snow(1.1), t, c0 + 1.4, 110, 430);
    out += pop(snow(0.7), t, c0 + 1.7, 720, 300);
    out += g(ctext(390, 230, 'つめたい クリーム', { size: 50, w: 900, fill: C.blue }), { o: prog(t, c0 + 1.2, 0.3) });
    const gO = prog(t, c1 + 0.2, 0.4);
    if (gO > 0) {
      const ck = prog(t, mid(1, 0.45), 2.4), pk = eio(prog(t, c2 + 0.5, 1.4));
      out += g(card(660, 600) + ctext(0, -246, 'つぶの なか', { size: 40, w: 900, fill: C.muted }) + g(bigGlob(170, { cryst: ck, poke: pk, crack: pk * 0.5 }), { x: -20, y: -20 }) +
        g(ctext(0, 232, 'あぶらの けっしょう', { size: 48, w: 900, fill: C.blueUi }), { o: prog(t, mid(1, 0.6), 0.3) * (1 - prog(t, c2 + 0.3, 0.3)) }) +
        g(ctext(0, 232, 'まくを つきやぶる', { size: 48, w: 900, fill: C.red }), { o: prog(t, c2 + 0.6, 0.3) }), { x: 1100, y: 450, o: gO });
      out += g(`<path d="M 0 -34 L 10 -10 L 34 0 L 10 10 L 0 34 L -10 10 L -34 0 L -10 -10 Z" fill="${C.red}"/>`, { x: 1100 - 20 + 170 + 70, y: 430 - 70, o: win(t, c2 + 1.6, c2 + 3.2, 0.3), s: 1 + 0.2 * Math.sin(t * 8) });
    }
    out += pop(`<rect x="-200" y="-110" width="400" height="220" rx="40" fill="${C.accent}"/>` + ctext(0, -36, 'バターに', { size: 54, w: 900, fill: '#fff' }) + ctext(0, 40, 'なりやすい', { size: 54, w: 900, fill: '#fff' }), t, mid(2, 0.62), 1670, 450);
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -590, L1 = 'なかに ある、あぶらの ちいさな つぶが、くっつくから', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // つぶが くっついて バターに
      const jk = eio(prog(t, 2.6, 2.6));
      let cl = '';
      const P = CL.slice(0, 9).map(([x, y], i) => [lerp(x * 1.7, x, jk) + Math.sin(t * 2 + i) * 6 * (1 - jk), lerp(y * 1.2 - 4, y, jk)]);
      for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 90) cl += `<line x1="${F1(P[i][0])}" y1="${F1(P[i][1])}" x2="${F1(P[j][0])}" y2="${F1(P[j][1])}" stroke="${BT.fat}" stroke-width="${F1(44 * clamp((90 - d) / 24))}" stroke-linecap="round"/>`; }
      P.forEach(([x, y]) => { cl += glob(x, y, 27, 1 - jk * 0.75, jk); });
      a += pop(`<rect x="-420" y="-170" width="840" height="300" rx="40" fill="${BT.water}"/>` + g(cl, { y: 70, s: 1.5 }), t, 1.8, 960, 660);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'ペットボトルに つめたい なまクリームを はんぶん', cue(1)],
        [dot(C.accent), 'ふたを しめて、おとなと こうたいで ふる', cue(2)],
        [dot(C.ochre), 'ぱしゃぱしゃ → おとが きえる → ごとごと', cue(3)],
        [dot(C.redUi), 'きいろい かたまりと しろい えきを みくらべる', cue(4)],
        [dot(C.blueUi), 'ふる まえに、なんぷんで かわるか よそう', cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 310 + i * 98); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: BT.room });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + g(petG('pb1', petCream(0.5 * eo(prog(t, cue(1) + 0.8, 1.6)))), { x: -120, y: 170, s: 0.95 }) + `<line x1="-30" y1="24" x2="50" y2="24" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 8"/>` + text(64, 26, 'はんぶん', { size: 34, w: 900, fill: C.red, anchor: 'start' }) + ctext(0, 216, 'にゅうしぼうの おおい もの', { size: 34, w: 900, fill: C.muted }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + g(petG('pb2', petCream(0.5)), { x: 0, y: 150 + Math.sin(t * 17) * 22, s: 0.85, r: Math.cos(t * 17) * 8 }) + g(text(0, 0, 'しゃか', { size: 50, w: 900, fill: C.ochre }), { x: -170, y: -90, r: -12 }) + g(text(0, 0, 'しゃか', { size: 50, w: 900, fill: C.ochre }), { x: 170, y: 20, r: 12 }) + ctext(0, 216, 'ふたは しっかり', { size: 38, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const L3 = [['ぱしゃぱしゃ', C.blueUi, 0.02], ['……（おとが きえる）', C.muted, 0.3], ['ごとごと', BT.butterDk, 0.52]];
        b += g(cd() + L3.map(([s, col, f], i) => g(ctext(0, 0, s, { size: i === 1 ? 38 : 60, w: 900, fill: col }), { y: -130 + i * 130, o: prog(t, mid(3, f), 0.3) })).join('') + g(arrow2(0, -86, 0, -44, C.ochre, 10), { o: prog(t, mid(3, 0.3), 0.3) }) + g(arrow2(0, 44, 0, 86, C.ochre, 10), { o: prog(t, mid(3, 0.52), 0.3) }), { x: PX, y: PY, o: p3 }); }
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) b += g(cd() + g(petG('pb4', petButter()), { x: -90, y: 180, s: 0.95 }) + text(20, -30, 'きいろい', { size: 36, w: 900, fill: BT.butterDk, anchor: 'start' }) + text(20, 16, 'かたまり', { size: 36, w: 900, fill: BT.butterDk, anchor: 'start' }) + text(20, 110, 'しろい えき', { size: 36, w: 900, fill: C.blueUi, anchor: 'start' }), { x: PX, y: PY, o: p4 });
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) { const ang = (t - cue(5)) * 60;
        b += g(cd() + `<circle cy="-30" r="150" fill="#fff" stroke="${C.ink}" stroke-width="10"/>` + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<line x1="0" y1="-164" x2="0" y2="-146" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" transform="rotate(${a} 0 -30)"/>`).join('') + `<line x1="0" y1="-30" x2="0" y2="-140" stroke="${C.red}" stroke-width="9" stroke-linecap="round" transform="rotate(${F1(ang)} 0 -30)"/><circle cy="-30" r="12" fill="${C.ink}"/>` + ctext(0, 200, 'なんぷんで かわる？', { size: 42, w: 900, fill: C.ochre }), { x: PX, y: PY, o: p5 }); }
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
    const pg = 'くわしくは サイトの「クリームを ふると なぜ バターに なるの？」へ ／ 出典は 概要欄に';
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
