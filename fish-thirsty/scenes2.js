// みのまわり図鑑 動画「さかなも のどが かわくの？ うみの さかなは うみの みずを のむの？」（さかなと みず）
// 出どころ：everyday-trivia trivia/fish-drink-seawater.md（絵の見本：assets/figures-fish2.js・figures-fishdrink.js、メモ：ideas/notes/fish-thirsty.md）
// 色の約束：うみ＝こい みずいろ、かわ＝うすい みずいろ、みずの うごき＝あおい やじるし と あおい しずく（からだを 出入りする 水は 点線）、
// しお＝白い しかく、おしっこ＝きいろの しずく、うみの さかな＝もも色、かわの さかな（きんぎょ）＝オレンジ、あたまの めいれい＝むらさき

const FD = {
  sea: '#7cc3ea', sea2: '#4a9fd6', seaD: '#2f7fb8', river: '#dff2f9', river2: '#c3e6f3', riverD: '#8cc3dc', riverT: '#3f8fb5',
  arrow: '#1f6fc4', drop: '#3b8fe0', dropL: '#bfe0fa', salt: '#ffffff', saltD: '#6f8798', pee: '#f6c530', peeD: '#a8862a',
  gold: '#f29a4c', goldD: '#cf6f2c', goldL: '#8a4a1c', tai: '#f28f8f', taiD: '#d0605e', taiL: '#8a2f2f', silver: '#c3ced6', silverD: '#8496a4', silverL: '#4a5a66',
  in: '#fff0e2', gut: '#ffcfb5', gutD: '#c98a6a', gill: '#d2553f', sig: '#8f6fd0', sigD: '#6a4bb0', sand: '#ecd9a8', sandD: '#d9c08a', weed: '#4f9f6a',
  eel: '#6b6b45', eelD: '#45452c', eelB: '#d9d6a8', glass: '#eaf6fb', glassD: '#9cbfd0', wall: '#394b5e', floor: '#566b80',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const TAU = Math.PI * 2;
const f1 = v => (+v).toFixed(1);

// ---------- 道具 ----------
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// からだを 出入りする 水の やじるし（点線が 先へ ながれる）
function dotArrow(x1, y1, x2, y2, t, o = 1, { col = FD.arrow, w = 11 } = {}) {
  if (o <= 0.01) return '';
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<g opacity="${f1(clamp(o) * 100) / 100}"><line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - Math.cos(a) * h * 0.7)}" y2="${f1(y2 - Math.sin(a) * h * 0.7)}" stroke="#fff" stroke-width="${w + 8}" stroke-linecap="round" opacity="0.75"/>` +
    `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - Math.cos(a) * h * 0.7)}" y2="${f1(y2 - Math.sin(a) * h * 0.7)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${w * 1.6} ${w * 1.5}" stroke-dashoffset="${f1(-t * 60)}"/>` +
    `<path d="M ${f1(x2)} ${f1(y2)} L ${f1(x2 - Math.cos(a - 0.5) * h)} ${f1(y2 - Math.sin(a - 0.5) * h)} L ${f1(x2 - Math.cos(a + 0.5) * h)} ${f1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>`;
}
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

// ---------- 水・しお・おしっこ ----------
// しお（白い しかく）
const saltSq = (x, y, r = 11, o = 1, rot = 0) => o <= 0.01 ? '' : `<rect x="${f1(x - r)}" y="${f1(y - r)}" width="${f1(r * 2)}" height="${f1(r * 2)}" rx="${f1(r * 0.28)}" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})" fill="${FD.salt}" stroke="${FD.saltD}" stroke-width="${f1(Math.max(2, r * 0.22))}" opacity="${f1(clamp(o) * 100) / 100}"/>`;
// 水の しずく（青）
const waterDrop = (x, y, r = 12, o = 1) => o <= 0.01 ? '' : `<g opacity="${f1(clamp(o) * 100) / 100}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${FD.drop}" stroke="#fff" stroke-width="${f1(Math.max(2, r * 0.2))}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.3)}" fill="${FD.dropL}"/></g>`;
// おしっこ（きいろの しずく。左へ とぶ かたち）
const peeDrop = (x, y, r = 12, o = 1, col = FD.pee) => o <= 0.01 ? '' : `<path d="M ${f1(x + r * 1.5)} ${f1(y)} Q ${f1(x + r * 0.2)} ${f1(y - r * 1.05)} ${f1(x - r)} ${f1(y)} Q ${f1(x + r * 0.2)} ${f1(y + r * 1.05)} ${f1(x + r * 1.5)} ${f1(y)} Z" fill="${col}" stroke="${FD.peeD}" stroke-width="${f1(Math.max(2, r * 0.18))}" opacity="${f1(clamp(o) * 100) / 100}"/>`;
// 水の 中に ちらばる しお
function saltField(n, seed, x0, y0, w, h, t = 0, { r = 11, skip = null } = {}) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd(i, seed) * w + Math.sin(t * 0.7 + i) * 6, y = y0 + rnd(i, seed + 1) * h + Math.cos(t * 0.6 + i * 1.3) * 6;
    if (skip && skip(x, y)) continue;
    o += saltSq(x, y, r, 0.95, rnd(i, seed + 2) * 60);
  }
  return o;
}
// うみ（こい みずいろ）と かわ（うすい みずいろ）
function seaBg(t, { id = 'fdsea', sand = true } = {}) {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FD.sea}"/><stop offset="1" stop-color="${FD.sea2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
  for (let i = 0; i < 4; i++) o += `<path d="M ${200 + i * 460} 0 L ${330 + i * 460} 0 L ${150 + i * 460 + Math.sin(t * 0.5 + i) * 30} 1080 L ${-40 + i * 460 + Math.sin(t * 0.5 + i) * 30} 1080 Z" fill="#fff" opacity="0.07"/>`;
  if (sand) o += `<path d="M 0 960 Q 480 920 960 956 T 1920 940 L 1920 1080 L 0 1080 Z" fill="${FD.sand}"/>`;
  return o;
}
function riverBg(t, { id = 'fdriv' } = {}) {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FD.river}"/><stop offset="1" stop-color="${FD.river2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
  for (let i = 0; i < 4; i++) o += `<path d="M ${200 + i * 460} 0 L ${330 + i * 460} 0 L ${150 + i * 460 + Math.sin(t * 0.5 + i) * 30} 1080 L ${-40 + i * 460 + Math.sin(t * 0.5 + i) * 30} 1080 Z" fill="#fff" opacity="0.22"/>`;
  o += `<path d="M 0 960 Q 480 930 960 950 T 1920 944 L 1920 1080 L 0 1080 Z" fill="#cdbf9c"/>`;
  [[150, 964, 40], [420, 950, 30], [1500, 956, 44], [1760, 950, 30]].forEach(([x, y, r]) => { o += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#a9a89c"/>`; });
  return o;
}
const weed = (x, y, h, t, col = FD.weed, seed = 0) => { const sw = Math.sin(t * 1.3 + seed) * 16; return `<path d="M ${x} ${y} Q ${x - 24 + sw * 0.4} ${y - h * 0.5} ${x + sw} ${y - h}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round"/>`; };
const bubbles = (t, n = 8, seed = 3, x0 = 0, w = 1920, y0 = 1000, h = 900) => { let o = ''; for (let i = 0; i < n; i++) { const f = ((t * (0.06 + rnd(i, seed) * 0.05) + rnd(i, seed + 1)) % 1); o += `<circle cx="${f1(x0 + rnd(i, seed + 2) * w + Math.sin(t * 2 + i) * 10)}" cy="${f1(y0 - f * h)}" r="${f1(6 + rnd(i, seed + 3) * 10)}" fill="none" stroke="#fff" stroke-width="3" opacity="${f1(0.55 * Math.sin(f * Math.PI))}"/>`; } return o; };

// ---------- さかなの道具 ----------
// さかな（右むき。からだの まん中が (0,0)。大きさは g() で かえる）
//   kind：'sea'（うみの さかな・もも色）/ 'river'（きんぎょ・オレンジ）/ 'salmon'（サケ・ぎん色）
//   m：口の ひらき 0〜1、wag：おびれの ゆれ、cut：からだの 中（のど → おなかの くだ）を 見せる 0〜1、dry：しおれぐあい 0〜1
const FP = { sea: [FD.tai, FD.taiD, FD.taiL], river: [FD.gold, FD.goldD, FD.goldL], salmon: [FD.silver, FD.silverD, FD.silverL] };
const GUT = [[[58, 1], [40, -3], [24, 4]], [[24, 4], [6, 13], [-10, 6]], [[-10, 6], [-26, -1], [-40, 13]]];
const GUT_D = 'M58 1Q40 -3 24 4Q6 13 -10 6Q-26 -1 -40 13';
// おなかの くだの 上の 点（u：0＝口 → 1＝おしり）
function gutPt(u) {
  const k = clamp(u) * 3, i = Math.min(2, Math.floor(k)), f = k - i, [a, b, c] = GUT[i];
  return [(1 - f) * (1 - f) * a[0] + 2 * (1 - f) * f * b[0] + f * f * c[0], (1 - f) * (1 - f) * a[1] + 2 * (1 - f) * f * b[1] + f * f * c[1]];
}
function fish(kind, { m = 0, wag = 0, cut = 0, eye = 'open', gillHi = 0 } = {}) {
  const [c, d, l] = FP[kind];
  const body = 'M62 0Q56 -28 10 -32Q-36 -32 -58 0Q-36 32 10 32Q56 28 62 0Z', tail = 'M-54 0L-90 -28Q-80 0 -90 28Z';
  let o = `<g transform="rotate(${f1(wag)} -54 0)"><path d="${tail}" fill="${d}" stroke="${l}" stroke-width="1"/></g>`;
  o += kind === 'river' ? `<path d="M-12 -31Q-2 -50 22 -30Z" fill="${d}"/><path d="M0 30Q8 44 18 30Z" fill="${d}"/>` : `<path d="M-34 -27Q-10 -52 26 -29Z" fill="${d}"/><path d="M-6 30Q2 43 14 30Z" fill="${d}"/><path d="M-36 24Q-30 36 -20 28Z" fill="${d}"/>`;
  o += `<path d="${body}" fill="${c}" stroke="${l}" stroke-width="1"/>`;
  if (kind === 'salmon') o += `<path d="M-50 2Q0 10 50 4" fill="none" stroke="#f0a0a8" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
  o += `<path d="M-30 14Q0 26 36 16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.45"/>`;
  if (cut > 0) {
    o += `<g opacity="${f1(clamp(cut) * 100) / 100}"><path d="M52 0Q47 -22 9 -25Q-28 -25 -46 0Q-28 25 9 25Q47 22 52 0Z" fill="${FD.in}" stroke="${d}" stroke-width="0.8" stroke-dasharray="3 2"/>`;
    o += `<path d="${GUT_D}" fill="none" stroke="${FD.gutD}" stroke-width="9.5" stroke-linecap="round"/><path d="${GUT_D}" fill="none" stroke="${FD.gut}" stroke-width="7" stroke-linecap="round"/></g>`;
  }
  if (gillHi > 0) o += `<path d="M30 -24Q14 0 30 24Q23 0 30 -24Z" fill="${FD.gill}" opacity="${f1(gillHi)}"/>`;
  o += `<path d="M29 -26Q17 0 30 26" fill="none" stroke="${d}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (cut < 0.5) o += `<path d="M8 6Q-2 12 4 20" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round" opacity="${f1(1 - cut * 2)}"/>`;
  o += `<circle cx="44" cy="-10" r="6.5" fill="#fff"/>` + (eye === 'closed' ? `<path d="M40 -10Q44 -7 48 -10" fill="none" stroke="#2a2a2a" stroke-width="1.6" stroke-linecap="round"/>` : `<circle cx="45.5" cy="-10" r="3.2" fill="#2a2a2a"/><circle cx="46.4" cy="-11" r="1" fill="#fff"/>`);
  o += m > 0.08 ? `<path d="M64 ${f1(-7 * m)}L${f1(64 - 15 * m)} 0L64 ${f1(7 * m)}Z" fill="#5b3a2a"/>` : `<path d="M62 1L54 2" stroke="#5b3a2a" stroke-width="2" stroke-linecap="round"/>`;
  return o;
}
// ウナギ（右むき。あたまが (0,0)、からだは 左へ のびる）
function eel(t, L = 520, { m = 0 } = {}) {
  let pts = '';
  for (let i = 0; i <= 24; i++) { const u = i / 24, x = -u * L, y = Math.sin(u * 7 - t * 5) * 26 * (0.25 + u * 0.75); pts += (i ? ' L ' : 'M ') + f1(x) + ' ' + f1(y); }
  let o = `<path d="${pts}" fill="none" stroke="${FD.eelD}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="${pts}" fill="none" stroke="${FD.eel}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>`;
  o += `<path d="${pts}" fill="none" stroke="${FD.eelB}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 12)" opacity="0.7"/>`;
  o += `<ellipse cx="6" cy="0" rx="34" ry="24" fill="${FD.eel}" stroke="${FD.eelD}" stroke-width="3"/><circle cx="16" cy="-8" r="7" fill="#fff"/><circle cx="18" cy="-8" r="3.6" fill="#2a2a2a"/>`;
  o += m > 0.08 ? `<path d="M40 ${f1(-9 * m)}L${f1(40 - 18 * m)} 2L40 ${f1(11 * m)}Z" fill="#3a2a22"/>` : `<path d="M38 6L24 8" stroke="#3a2a22" stroke-width="3" stroke-linecap="round"/>`;
  return o;
}
// コップ（まん中 下が (0,0)）。k：水の 色（0＝かわ 〜 1＝うみ）
function cup(w, h, k) {
  const tw2 = w * 0.5, bw = w * 0.4, col = mix('#d4eef8', '#5aa9dc', k);
  return `<path d="M ${-tw2 * 0.96} ${-h * 0.86} L ${tw2 * 0.96} ${-h * 0.86} L ${bw * 0.95} ${-8} Q ${bw * 0.95} 0 ${bw * 0.8} 0 L ${-bw * 0.8} 0 Q ${-bw * 0.95} 0 ${-bw * 0.95} ${-8} Z" fill="${col}"/>` +
    `<path d="M ${-tw2} ${-h} L ${-bw} ${-10} Q ${-bw} 4 ${-bw + 14} 4 L ${bw - 14} 4 Q ${bw} 4 ${bw} ${-10} L ${tw2} ${-h}" fill="none" stroke="${FD.glassD}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M ${-tw2 * 0.74} ${-h * 0.76} L ${-bw * 0.74} ${-h * 0.2}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>`;
}
const OPTS = [['①', 'ごくごく、たくさん のんで いる'], ['②', 'のまない。からだが ぬれて いるから だいじょうぶ'], ['③', 'あめが ふった ときだけ、あめの みずを のむ']];
const paku = (t, T = 1.2) => Math.max(0, Math.sin(TAU * t / T));

// 1. つかみ：さかなは いつも 水の 中。うみの さかなは、しょっぱい うみの 水を のんで いる？
const TK = { x: 190, y: 110, w: 1540, h: 660 };
SCENES.push({
  id: 'hook',
  draw(t) {
    const { x, y, w, h } = TK;
    let out = `<rect width="1920" height="1080" fill="${FD.wall}"/><rect y="800" width="1920" height="280" fill="${FD.floor}"/>`;
    // 水そう（うみの 水）
    let tk = `<clipPath id="tkc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#tkc)">` + seaBg(t, { sand: false });
    tk += `<path d="M ${x} ${y + h - 60} Q ${x + w * 0.3} ${y + h - 96} ${x + w * 0.6} ${y + h - 62} T ${x + w} ${y + h - 70} L ${x + w} ${y + h} L ${x} ${y + h} Z" fill="${FD.sand}"/>`;
    tk += weed(x + 130, y + h - 60, 190, t, FD.weed, 1) + weed(x + 190, y + h - 56, 130, t, '#3f8f5a', 2) + weed(x + w - 150, y + h - 62, 210, t, FD.weed, 3) + weed(x + w - 96, y + h - 60, 140, t, '#3f8f5a', 4);
    tk += bubbles(t, 9, 5, x + 60, w - 120, y + h - 40, h - 60);
    // うしろを およぐ 小さな さかな（左へ。あたまも 左むき）
    for (let i = 0; i < 4; i++) { const fx = x + w + 200 - ((t * 60 + i * 420) % (w + 500)), fy = y + 110 + i * 70 + Math.sin(t * 1.4 + i) * 12; tk += g(fish('salmon', { wag: Math.sin(t * 7 + i) * 12 }), { x: fx, y: fy, s: 0.7, o: 0.55 }) .replace('scale(0.7)', 'scale(-0.7 0.7)'); }
    // 大きな さかな（右へ およいで きて、まん中で とまる）
    const sw = eo(prog(t, 0.2, 3.2)), FX = lerp(x - 260, 940, sw), FY = 420 + Math.sin(t * 1.6) * 10;
    const drinkO = prog(t, cue(3) + 0.3, 0.4);
    tk += g(fish('sea', { wag: Math.sin(t * (sw < 1 ? 9 : 4)) * 12, m: drinkO > 0 ? paku(t - cue(3)) : 0 }), { x: FX, y: FY, s: 3.4 });
    // しょっぱい うみの 水（しおの しかく）
    const sO = prog(t, cue(3) + (cueE(3) - cue(3)) * 0.25, 0.5);
    if (sO > 0) tk += g(saltField(26, 11, x + 40, y + 40, w - 80, h - 150, t, { r: 12, skip: (sx, sy) => Math.hypot((sx - FX) / 330, (sy - FY) / 150) < 1 }), { o: sO });
    tk += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="none" stroke="#22303f" stroke-width="18"/><rect x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" rx="16" fill="none" stroke="#fff" stroke-width="4" opacity="0.25"/>`;
    out += tk;
    out += lab(960, 190, 'まわりは みずだらけ', prog(t, cue(1) + 0.3, 0.3) * (1 - prog(t, cue(2) - 0.1, 0.3)), { col: FD.seaD, size: 48 });
    out += lab(960, 190, 'しょっぱい うみの みずを、のむ？', prog(t, cue(3) + (cueE(3) - cue(3)) * 0.3, 0.3), { col: FD.seaD, size: 48 });
    out += pop(text(0, 0, '？', { size: 190, w: 900, fill: '#fff', extra: `stroke="${FD.seaD}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + (cueE(3) - cue(3)) * 0.55, 1330, 380);
    out += kidShow('B', t, 120, 1000, { s: 0.62, start: 0.3, n: 0, bubble: false, look: [8, -6] });
    out += kidShow('S', t, 1790, 1000, { s: 0.62, start: 0.5, n: 1, look: [-8, -6], side: 'left' });
    // 題名
    const t0 = cueE(3) + 0.6, tk2 = prog(t, t0, 0.6);
    if (tk2 > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk2)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 210);
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">さかなも <tspan fill="${FD.seaD}">のどが かわく</tspan>の？</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="76" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">うみの さかなは <tspan fill="${FD.taiD}">うみの みずを のむ</tspan>の？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(fish('sea', { m: 0.8 }), { x: -120, y: 0, s: 1.9 }) + waterDrop(60, -6, 22) + waterDrop(120, 14, 16) + text(240, -6, '？', { size: 130, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'うみの さかなは、うみの みずを のんで いる？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(fish('sea', { m: paku(t, 1.6) * 0.8, wag: Math.sin(t * 4) * 8 }), { x: -30, y: 10, s: 1.5 }) + text(120, -50, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1650, 240);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. しょっぱさ くらべ：かわの 水（しお ほとんど なし）／さかなの からだの 水（すこし）／うみの 水（たくさん）
SCENES.push({
  id: 'salt',
  draw(t) {
    let out = PAPER + topBadge();
    const d2 = cueE(2) - cue(2);
    out += lab(960, 130, 'みずの しょっぱさ くらべ', prog(t, 0.3, 0.3) * (1 - prog(t, cue(2) + d2 * 0.5, 0.3)), { col: FD.seaD, size: 48 });
    const XS = [390, 960, 1530], BY = 640, CW = 330, CH = 360;
    const cups = [
      { k: 0, n: 0, name: 'かわの みず', note: 'しお：ほとんど なし', st: cue(0), col: FD.riverT },
      { k: 0.42, n: 3, name: 'さかなの からだの みず', note: 'しお：すこし', st: cue(2), col: FD.taiD },
      { k: 1, n: 9, name: 'うみの みず', note: 'しお：たくさん', st: cue(1), col: FD.seaD },
    ];
    const SP = [[-60, -60], [50, -110], [0, -190], [-80, -160], [80, -220], [-30, -250], [70, -50], [-100, -240], [20, -120]];
    cups.forEach((c, i) => {
      let s = cup(CW, CH, c.k);
      for (let j = 0; j < c.n; j++) { const k = back(prog(t, c.st + 0.5 + j * 0.16, 0.35)); if (k > 0) s += g(saltSq(0, 0, 20, 1, j * 23), { x: SP[j][0] * 0.95 + Math.sin(t * 1.2 + j) * 4, y: SP[j][1] + Math.cos(t * 1.1 + j) * 4, s: k }); }
      out += pop(s, t, c.st - 0.1, XS[i], BY);
      out += lab(XS[i], BY + 62, c.name, prog(t, c.st + 0.1, 0.3), { col: c.col, size: i === 1 ? 38 : 44 });
      out += g(ctext(XS[i], BY + 140, c.note, { size: 40, w: 900, fill: C.ink }), { o: prog(t, c.st + 0.8, 0.3) });
    });
    out += pop(g(fish('river', { wag: Math.sin(t * 4) * 8 }), { s: 1.1 }), t, cue(0) + 0.3, XS[0] + 130, 214);
    out += pop(g(fish('sea', { wag: Math.sin(t * 4 + 1) * 8 }), { s: 1.1 }), t, cue(1) + 0.3, XS[2] + 130, 214);
    // さかなの からだ（まん中）
    out += pop(g(fish('sea', { cut: 1 }), { s: 1.1 }) + `<path d="M 0 50 L 0 84" stroke="${FD.taiD}" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>`, t, cue(2) + 0.1, XS[1] + 130, 214);
    out += pop(badge('さかなの からだの みずは、うみの およそ 3ぶんの1', { fill: FD.taiD, size: 44 }), t, cue(2) + d2 * 0.55, 960, 130);
    return out;
  },
});

// 4. 水は しおの うすい ほうから こい ほうへ。だから うみの さかなは、からだの 水が うみへ にげる
SCENES.push({
  id: 'pull',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d3 = cueE(3) - cue(3);
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4), bO = prog(t, cue(1) - 0.2, 0.4);
    let out = PAPER;
    if (aO > 0) {
      // A：まん中の かべを はさんだ 水そう。左＝しおが うすい、右＝しおが こい
      const X0 = 360, X1 = 1560, MX = 960, Y0 = 250, Y1 = 760;
      const mv = eio(prog(t, cue(0) + d0 * 0.3, d0 * 0.6)), lvL = lerp(330, 400, mv), lvR = lerp(330, 262, mv);
      let a = `<rect x="${X0}" y="${lvL}" width="${MX - X0}" height="${Y1 - lvL}" fill="#d4eef8"/><rect x="${MX}" y="${lvR}" width="${X1 - MX}" height="${Y1 - lvR}" fill="#6db5e2"/>`;
      a += saltField(3, 31, X0 + 70, 470, MX - X0 - 140, 220, t, { r: 18 }) + saltField(12, 37, MX + 60, 380, X1 - MX - 120, 330, t, { r: 18 });
      // かべを とおる 水の しずく（左 → 右）
      for (let i = 0; i < 7; i++) {
        const f = ((t * 0.45 + i / 7) % 1), yy = 470 + (i * 97 % 250);
        a += waterDrop(lerp(MX - 250, MX + 250, f), yy + Math.sin(f * 6 + i) * 8, 17, prog(t, cue(0) + d0 * 0.25, 0.4) * Math.sin(f * Math.PI));
      }
      a += `<line x1="${MX}" y1="${Y0 + 20}" x2="${MX}" y2="${Y1}" stroke="${C.ochre}" stroke-width="10" stroke-dasharray="22 16" stroke-linecap="round"/>`;
      a += `<path d="M ${X0} ${Y0} L ${X0} ${Y1} L ${X1} ${Y1} L ${X1} ${Y0}" fill="none" stroke="${FD.glassD}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
      a += lab(660, 190, 'しおが うすい', prog(t, 0.4, 0.3), { col: FD.riverT, size: 46 }) + lab(1260, 190, 'しおが こい', prog(t, 0.6, 0.3), { col: FD.seaD, size: 46 });
      a += g(arrow2(790, 420, 1130, 420, FD.arrow, 16), { o: prog(t, cue(0) + d0 * 0.3, 0.4) });
      a += lab(960, 340, 'みずは、こい ほうへ うごく', prog(t, cue(0) + d0 * 0.5, 0.3), { col: FD.arrow, size: 46 });
      out += g(a + topBadge(), { o: aO });
    }
    if (bO > 0) {
      // B：うみの さかな。からだの 水が、まわりの うみへ にげる
      const FX = 980, FY = 440, S = 5.2, W = (x, y) => [FX + x * S, FY + y * S];
      const dry = eio(prog(t, cue(3) + 0.3, d3 * 0.7));
      let b = seaBg(t) + topBadge();
      b += saltField(34, 51, 60, 130, 1800, 700, t, { r: 13, skip: (x, y) => Math.hypot((x - FX + 60) / 520, (y - FY) / 250) < 1 });
      b += g(fish('sea', { cut: 0.92, wag: Math.sin(t * 3) * 6, eye: dry > 0.4 ? 'closed' : 'open' }), { x: FX, y: FY + Math.sin(t * 1.4) * 6, s: S });
      [[-20, -14], [14, 14], [-34, 8]].forEach(([x, y], i) => { const [wx, wy] = W(x, y); b += saltSq(wx, wy, 13, 1, i * 25); });
      // にげる 水（点線の やじるし）
      const esc = prog(t, cue(1) + d1 * 0.35, 0.5);
      [[-30, -16, -48, -47], [4, -18, 10, -49], [-34, 16, -52, 47], [2, 18, 8, 49], [29, -10, 46, -46], [29, 10, 46, 46]].forEach(([x1, y1, x2, y2], i) => {
        const [ax, ay] = W(x1, y1), [bx, by] = W(x2, y2); b += dotArrow(ax, ay, bx, by, t, esc * clamp((t - cue(1) - d1 * 0.35) * 2 - i * 0.3));
        const f = ((t * 0.6 + i * 0.23) % 1); b += waterDrop(lerp(ax, bx, f), lerp(ay, by, f), 14, esc * Math.sin(f * Math.PI));
      });
      b += lab(690, 150, 'からだの なか：しおが うすい', prog(t, cue(1) + 0.2, 0.3), { col: FD.taiD, size: 42 }) + lab(1460, 150, 'うみ：しおが こい', prog(t, cue(1) + 0.5, 0.3), { col: FD.seaD, size: 42 });
      b += lab(1500, 770, 'みずが うみへ にげる', esc * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: FD.arrow, size: 44 });
      // からだの 水の メーター
      const mO = prog(t, cue(3) + 0.1, 0.4);
      if (mO > 0) {
        const GX = 1680, GY = 330, GH = 330, lv = lerp(0.92, 0.42, dry);
        let m = `<rect x="${GX - 44}" y="${GY}" width="88" height="${GH}" rx="20" fill="#fff" stroke="${dry > 0.75 && Math.sin(t * 9) > 0 ? C.red : FD.seaD}" stroke-width="7"/>`;
        m += `<rect x="${GX - 34}" y="${f1(GY + 10 + (GH - 20) * (1 - lv))}" width="68" height="${f1((GH - 20) * lv)}" rx="12" fill="${FD.drop}"/>`;
        m += lab(GX, GY - 56, 'からだの みず', 1, { col: FD.seaD, size: 38 });
        m += lab(GX, GY + GH + 60, 'たりない！', prog(t, cue(3) + d3 * 0.7, 0.3), { col: C.red, size: 44 });
        b += g(m, { o: mO });
      }
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 250, 850, { s: 0.9, start: cue(2) - 1.0, n: 0, side: 'right' }), { o: bO });
    }
    return out;
  },
});

// 5. うみの さかな：ごくごく のむ → おなかで 水だけ とりこむ → しおは えらから すてる → おしっこは すこし
SCENES.push({
  id: 'drink',
  draw(t) {
    const FX = 960, FY = 430, S = 5.6, W = (x, y) => [FX + x * S, FY + y * S];
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d4 = cueE(4) - cue(4);
    let out = seaBg(t) + topBadge();
    out += saltField(30, 71, 60, 130, 1800, 700, t, { r: 13, skip: (x, y) => Math.hypot((x - FX + 60) / 560, (y - FY) / 270) < 1 });
    const drinking = prog(t, cue(0) + 0.3, 0.4), gillK = prog(t, cue(2) + 0.2, 0.4);
    out += g(fish('sea', { cut: 0.95, wag: Math.sin(t * 3) * 6, m: drinking > 0 ? 0.25 + 0.75 * paku(t, 0.9) : 0, gillHi: gillK * (0.5 + 0.3 * Math.sin(t * 6)) }), { x: FX, y: FY, s: S });
    // のんだ 水（しずく）と しお（しかく）が、口から くだを すすむ
    const absorb = prog(t, cue(1) + 0.2, 0.5);
    for (let i = 0; i < 9; i++) {
      const f = ((t * 0.3 + i / 9) % 1), isSalt = i % 3 === 2;
      let x, y, o = drinking;
      if (f < 0.3) { const k = f / 0.3; [x, y] = W(lerp(118, 60, k), lerp((i % 3 - 1) * 14, 1, k)); o *= clamp(k * 3); }
      else {
        const u = (f - 0.3) / 0.7 * 0.92; [x, y] = W(...gutPt(u));
        if (!isSalt && absorb > 0 && u > 0.3) {
          // 水だけ、くだの かべを こえて からだへ
          const k = clamp((u - 0.3) / 0.45), dir = i % 2 ? -1 : 1; y += dir * k * 13 * S; o *= 1 - clamp((k - 0.6) / 0.4);
        } else if (isSalt && gillK > 0 && u > 0.12) {
          // しおは えらへ
          const k = clamp((u - 0.12) / 0.3), [gx, gy] = W(27, (i % 2 ? -1 : 1) * 14), [ex, ey] = W(-6, (i % 2 ? -1 : 1) * 62);
          const [sx, sy] = W(...gutPt(0.12));
          if (k < 0.5) { x = lerp(sx, gx, k * 2); y = lerp(sy, gy, k * 2); } else { x = lerp(gx, ex, k * 2 - 1); y = lerp(gy, ey, k * 2 - 1); o *= 1 - clamp((k - 0.8) / 0.2); }
        } else if (u > 0.86) o *= 1 - (u - 0.86) / 0.06;
      }
      out += isSalt ? saltSq(x, y, 12, o, f * 200) : waterDrop(x, y, 13, o);
    }
    out += lab(1560, 250, 'ごくごく', drinking * (1 - prog(t, cue(1) - 0.1, 0.3)), { col: FD.arrow, size: 54 });
    // おなかで 水だけ とりこむ
    const [g1x, g1y] = W(...gutPt(0.55));
    out += tag(g1x, g1y, 1080, 800, 'おなかで みずだけ とりこむ', absorb * (1 - prog(t, cue(2) - 0.1, 0.3)), { col: FD.arrow, size: 44 });
    if (absorb > 0) [[0.42, -1], [0.6, 1], [0.76, -1]].forEach(([u, dir], i) => { const [px, py] = W(...gutPt(u)); out += dotArrow(px, py + dir * 26, px, py + dir * 92, t, absorb * (1 - prog(t, cue(4) - 0.2, 0.4)), { w: 9 }); });
    // しおは えらから そとへ
    const [gx, gy] = W(27, -22), [ex, ey] = W(-2, -70);
    if (gillK > 0) {
      const gO = gillK * (1 - prog(t, cue(4) - 0.2, 0.3));
      [-1, 1].forEach(sd => {
        const [ax, ay] = W(27, sd * 20), [bx, by] = W(6, sd * 62);
        out += g(arrow2(ax, ay, bx, by, FD.saltD, 9), { o: gO * 0.8 });
        for (let i = 0; i < 3; i++) { const f = ((t * 0.8 + i / 3 + (sd > 0 ? 0.17 : 0)) % 1); out += saltSq(lerp(ax, bx - 40, f) , lerp(ay, by + sd * 50, f), 15, gO * Math.sin(f * Math.PI), f * 300); }
      });
    }
    out += tag(gx + 4, gy + 40, 1290, 150, 'しおは えらから そとへ', gillK * (1 - prog(t, cue(4) - 0.1, 0.3)), { col: FD.saltD, size: 44 });
    // おしっこは すこし
    const pO = prog(t, cue(4) + 0.3, 0.4);
    if (pO > 0) {
      const [px, py] = W(-44, 20), f = ((t - cue(4)) * 0.5) % 1;
      out += peeDrop(px - f * 150, py + f * 50, 14, pO * Math.sin(f * Math.PI));
      out += tag(px - 30, py + 14, 560, 770, 'おしっこは すこし', pO, { col: FD.peeD, size: 44 });
    }
    out += kidShow('B', t, 150, 850, { s: 0.56, start: cue(3) - 1.0, n: 0, side: 'right', end: cue(4) + 0.2 });
    return out;
  },
});

// 6. かわや いけの さかな：はんたい。水が 入って くる → ほとんど のまない → うすい おしっこを たくさん
SCENES.push({
  id: 'river',
  draw(t) {
    const FX = 960, FY = 440, S = 5.6, W = (x, y) => [FX + x * S, FY + y * S];
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    let out = riverBg(t) + topBadge();
    out += weed(140, 960, 260, t, FD.weed, 1) + weed(210, 960, 170, t, '#3f8f5a', 2) + weed(1790, 960, 240, t, FD.weed, 3);
    out += g(fish('river', { cut: 0.95, wag: Math.sin(t * 3) * 6 }), { x: FX, y: FY + Math.sin(t * 1.4) * 5, s: S });
    [[-20, -14], [14, 14], [-34, 8]].forEach(([x, y], i) => { const [wx, wy] = W(x, y); out += saltSq(wx, wy, 13, 1, i * 25); });
    out += lab(960, 150, 'かわや いけの さかなは、はんたい', prog(t, cue(0) + 0.2, 0.3) * (1 - prog(t, cue(1) - 0.1, 0.3)), { col: FD.goldD, size: 50 });
    out += lab(560, 150, 'からだの なか：しおが こい', prog(t, cue(1) + 0.2, 0.3), { col: FD.goldD, size: 42 }) + lab(1400, 150, 'かわ：しおが ほとんど ない', prog(t, cue(1) + 0.5, 0.3), { col: FD.riverT, size: 42 });
    // 入って くる 水
    const inn = prog(t, cue(1) + d1 * 0.4, 0.5);
    [[-46, -44, -30, -16], [9, -45, 4, -18], [-50, 46, -34, 16], [8, 48, 2, 18], [46, -42, 30, -11], [46, 44, 30, 11]].forEach(([x1, y1, x2, y2], i) => {
      const [ax, ay] = W(x1, y1), [bx, by] = W(x2, y2); out += dotArrow(ax, ay, bx, by, t, inn * clamp((t - cue(1) - d1 * 0.4) * 2 - i * 0.3));
      const f = ((t * 0.6 + i * 0.23) % 1); out += waterDrop(lerp(ax, bx, f), lerp(ay, by, f), 14, inn * Math.sin(f * Math.PI));
    });
    out += lab(1480, 770, 'みずが どんどん はいって くる', inn * (1 - prog(t, cue(2) - 0.1, 0.3)), { col: FD.arrow, size: 42 });
    // ほとんど のまない
    const nO = prog(t, cue(2) + 0.2, 0.4);
    const [mx, my] = W(64, 0);
    out += g(waterDrop(0, 0, 24) + noSign(54), { x: mx + 110, y: my, o: nO, s: lerp(1.3, 1, eo(nO)) });
    out += lab(mx + 150, my - 110, 'ほとんど のまない', nO * (1 - prog(t, cue(3) + d3 * 0.5, 0.3)), { col: C.redUi, size: 44 });
    // うすい おしっこを たくさん
    const pO = prog(t, cue(3) + d3 * 0.3, 0.4);
    if (pO > 0) {
      const [px, py] = W(-44, 20);
      for (let i = 0; i < 6; i++) { const f = (((t - cue(3)) * 0.55 + i / 6) % 1); out += peeDrop(px - f * 300, py + f * 110 + Math.sin(f * 5 + i) * 10, 17, pO * Math.sin(f * Math.PI), '#fbe9a0'); }
      out += tag(px - 80, py + 60, 520, 780, 'うすい おしっこを たくさん', pO, { col: FD.peeD, size: 44 });
    }
    return out;
  },
});

// 7. さかなも「のどが かわいた」と おもって のむ？ → あたまの うしろからの めいれいで、しぜんに ごくん
SCENES.push({
  id: 'thirst',
  draw(t) {
    const FX = 820, FY = 480, S = 5.4, W = (x, y) => [FX + x * S, FY + y * S];
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    let out = seaBg(t) + topBadge();
    const sigK = prog(t, cue(1) + d1 * 0.22, 0.5), gulp = prog(t, cue(1) + d1 * 0.5, 0.4);
    out += g(fish('sea', { cut: 0.95, wag: Math.sin(t * 3) * 6, m: gulp > 0 ? 0.2 + 0.8 * paku(t, 1.0) : 0 }), { x: FX, y: FY, s: S });
    // あたまの 中（のう）。うしろの ほうが めいれいを 出す
    const [bx, by] = W(40, -17);
    let br = `<ellipse cx="${bx - 12}" cy="${by}" rx="50" ry="29" fill="#f7c9c4" stroke="#b9766e" stroke-width="4"/><path d="M ${bx - 30} ${by - 14} Q ${bx - 20} ${by} ${bx - 30} ${by + 14} M ${bx - 6} ${by - 20} Q ${bx + 4} ${by} ${bx - 6} ${by + 20}" fill="none" stroke="#b9766e" stroke-width="3" stroke-linecap="round"/>`;
    br += `<ellipse cx="${bx - 50}" cy="${by + 8}" rx="${20 + Math.sin(t * 7) * 2 * sigK}" ry="${18 + Math.sin(t * 7) * 2 * sigK}" fill="${mix('#f7c9c4', FD.sig, sigK)}" stroke="${mix('#b9766e', FD.sigD, sigK)}" stroke-width="4"/>`;
    out += g(br, { o: prog(t, cue(1) + 0.2, 0.4) });
    // めいれい（むらさき）：あたまの うしろ → のど
    const [tx, ty] = W(26, 4);
    if (sigK > 0) for (let i = 0; i < 3; i++) { const f = ((t * 1.1 + i / 3) % 1); out += `<circle cx="${f1(lerp(bx - 50, tx, f))}" cy="${f1(lerp(by + 12, ty, f))}" r="10" fill="${FD.sig}" stroke="#fff" stroke-width="3" opacity="${f1(sigK * Math.sin(f * Math.PI))}"/>`; }
    // ごくん：口の 中の 水を のみこむ
    if (gulp > 0) for (let i = 0; i < 4; i++) { const f = ((t * 0.5 + i / 4) % 1); const [x, y] = f < 0.35 ? W(lerp(110, 60, f / 0.35), 0) : W(...gutPt((f - 0.35) / 0.65 * 0.6)); out += waterDrop(x, y, 13, gulp * Math.sin(f * Math.PI)); }
    // かんがえる ふきだし（のどが かわいた…？）
    const qO = prog(t, cue(0) + d0 * 0.3, 0.4) * (1 - prog(t, cue(1) + d1 * 0.2, 0.4));
    if (qO > 0) {
      const [hx, hy] = W(44, -34);
      let q = `<circle cx="${hx + 50}" cy="${hy - 20}" r="12" fill="#fff"/><circle cx="${hx + 100}" cy="${hy - 50}" r="20" fill="#fff"/>`;
      q += `<g filter="url(#shadow)"><rect x="${hx + 130}" y="${hy - 190}" width="600" height="210" rx="105" fill="#fff"/></g>` + ctext(hx + 430, hy - 122, 'のどが', { size: 60, w: 900, fill: FD.seaD }) + ctext(hx + 430, hy - 50, 'かわいた…？', { size: 60, w: 900, fill: FD.seaD });
      out += g(q, { o: qO });
    }
    out += tag(bx - 50, by + 8, 430, 190, 'あたまの うしろからの めいれい', sigK, { col: FD.sigD, size: 44 });
    out += lab(1500, 330, 'しぜんに', gulp, { col: FD.arrow, size: 50 }) + pop(badge('ごくん', { fill: FD.arrow, size: 64, pad: 44 }), t, cue(1) + d1 * 0.5, 1500, 450);
    out += g(ctext(960, 800, 'くちの なかには、いつも みずが ある', { size: 40, w: 900, fill: '#fff', extra: `stroke="${FD.seaD}" stroke-width="9" paint-order="stroke" stroke-linejoin="round"` }), { o: gulp });
    return out;
  },
});

// 8. ウナギや サケは、かわと うみを いききする。かわでは のまず、うみでは のむ（きりかえる）
SCENES.push({
  id: 'switch',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), D = sceneDur(NOW.i);
    let out = `<linearGradient id="swg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${FD.river}"/><stop offset="0.42" stop-color="${FD.river2}"/><stop offset="0.58" stop-color="${FD.sea}"/><stop offset="1" stop-color="${FD.sea2}"/></linearGradient><rect width="1920" height="1080" fill="url(#swg)"/>`;
    out += `<path d="M 0 960 Q 480 930 960 950 T 1920 944 L 1920 1080 L 0 1080 Z" fill="${FD.sand}"/>`;
    out += saltField(18, 91, 1120, 140, 740, 760, t, { r: 13 });
    out += `<line x1="960" y1="120" x2="960" y2="940" stroke="#fff" stroke-width="6" stroke-dasharray="18 16" opacity="0.7"/>` + topBadge();
    out += lab(480, 150, 'かわ', prog(t, 0.3, 0.3), { col: FD.riverT, size: 56 }) + lab(1440, 150, 'うみ', prog(t, 0.5, 0.3), { col: FD.seaD, size: 56 });
    // ウナギ：かわ → うみ（右へ。あたまも 右むき）
    const ek = prog(t, cue(0) + 0.2, D - cue(0) - 1.6), EX = lerp(330, 1700, eio(ek)), EY = 590 + Math.sin(t * 1.3) * 10, inSea = clamp((EX - 900) / 160);
    out += g(eel(t, 420, { m: inSea * paku(t, 0.9) }), { x: EX, y: EY });
    if (inSea > 0) for (let i = 0; i < 3; i++) { const f = ((t * 0.9 + i / 3) % 1); out += waterDrop(EX + 150 - f * 110, EY + 2, 12, inSea * Math.sin(f * Math.PI)); }
    // サケ：うみ → かわ（左へ。あたまも 左むき）
    const SX = lerp(1640, 300, eio(ek)), SY = 360 + Math.sin(t * 1.5 + 1) * 10, sSea = clamp((SX - 1000) / 160);
    out += `<g transform="translate(${f1(SX)} ${f1(SY)}) scale(-2.3 2.3)">${fish('salmon', { wag: Math.sin(t * 8) * 12, m: sSea * paku(t, 0.9) })}</g>`;
    if (sSea > 0) for (let i = 0; i < 3; i++) { const f = ((t * 0.9 + i / 3) % 1); out += waterDrop(SX - 260 + f * 110, SY, 12, sSea * Math.sin(f * Math.PI)); }
    out += lab(SX + 20, SY - 110, 'サケ', prog(t, cue(0) + 0.6, 0.3), { col: FD.silverL, size: 42 }) + lab(EX - 200, EY + 84, 'ウナギ', prog(t, cue(0) + 0.4, 0.3), { col: FD.eelD, size: 42 });
    out += pop(badge('かわでは のまない', { fill: FD.riverT, size: 46 }), t, cue(1) + 0.2, 480, 790) + pop(badge('うみでは のむ', { fill: FD.seaD, size: 46 }), t, cue(1) + d1 * 0.3, 1440, 790);
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -620, as = OPTS[0][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NXc, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['からだの みずが うみへ にげる', FD.arrow], ['だから うみの みずを のむ', FD.taiD], ['しおは えらから すてる', FD.saltD]], t, 960, 540, { start: 2.6, step: 1.5, size: 36, gap: 24 });
      a += pop(g(fish('sea'), { s: 1.3 }) + dotArrow(-20, -50, -50, -110, t, 1, { w: 8 }) + dotArrow(-20, 50, -50, 110, t, 1, { w: 8 }), t, 2.6, 360, 700);
      a += pop(g(fish('sea', { m: 0.9 }), { s: 1.3 }) + waterDrop(110, 0, 16) + waterDrop(150, -12, 12), t, 4.1, 930, 700);
      a += pop(g(fish('sea', { gillHi: 0.7 }), { s: 1.3 }) + saltSq(10, -70, 13) + saltSq(-20, -100, 13, 1, 30) + saltSq(10, 72, 13, 1, 15), t, 5.6, 1560, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 172);
      const items = [
        [g(fish('sea'), { s: 0.44 }), [['すいぞくかんで、うみの さかなと かわの さかなの', cue(1)], ['すいそうが わかれて いるか みよう', cue(1)]], C.ink],
        [warnIcon(0.5), [['ガラスは たたかない', cue(2)]], C.red],
        [warnIcon(0.5), [['きんぎょの みずに、しおや うみの みずを', cue(3)], ['いれて ためさない', cue(3)]], C.red],
        [warnIcon(0.5), [['ひとは うみの みずを のんでは いけない。', cue(4)], ['うみで あそぶ ときも のみこまない', cue(4)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 930, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - (ls.length > 1 ? 26 : 0) + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① うみの 水そうと かわの 水そう
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${FD.wall}"/>`;
        [[-148, FD.sea, 'うみ', 'sea', FD.seaD], [148, FD.river, 'かわ', 'river', FD.riverT]].forEach(([x, col, nm, kind, c2], i) => {
          q += `<rect x="${x - 125}" y="-110" width="250" height="210" rx="14" fill="${col}" stroke="#22303f" stroke-width="10"/>`;
          q += g(fish(kind, { wag: Math.sin(t * 5 + i) * 10 }), { x: x + Math.sin(t * 0.9 + i * 2) * 26, y: -6 + Math.sin(t * 1.3 + i) * 8, s: 0.9 });
          q += `<rect x="${x - 70}" y="116" width="140" height="56" rx="12" fill="#fff" stroke="${c2}" stroke-width="5"/>` + ctext(x, 146, nm, { size: 36, w: 900, fill: c2 });
        });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② ガラスは たたかない
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${FD.wall}"/><rect x="-260" y="-150" width="330" height="300" rx="14" fill="${FD.sea}" stroke="#22303f" stroke-width="10"/>`;
        q += g(fish('sea', { wag: Math.sin(t * 5) * 10 }), { x: -110, y: 0, s: 1.3 });
        const kx = 150 + Math.abs(Math.sin(t * 5)) * 24, ky = 16;
        q += `<g transform="translate(${kx} ${ky})"><rect x="-60" y="-44" width="150" height="90" rx="40" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><path d="M -28 -40 L -28 34 M 0 -42 L 0 38 M 28 -42 L 28 34" stroke="${CH.skinShade}" stroke-width="4" stroke-linecap="round"/></g>`;
        q += g(noSign(84), { x: 150, y: 16 }) + ctext(150, -132, 'たたかない', { size: 40, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ きんぎょの 水に しおを 入れない
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf3dc"/><rect x="-300" y="110" width="600" height="80" fill="#e6cfa0"/>`;
        q += `<path d="M -230 -40 Q -250 130 -110 130 Q 30 130 10 -40 Z" fill="${FD.river}" stroke="${FD.glassD}" stroke-width="8"/><ellipse cx="-110" cy="-40" rx="120" ry="18" fill="${FD.river2}" stroke="${FD.glassD}" stroke-width="8"/>`;
        q += g(fish('river', { wag: Math.sin(t * 5) * 10 }), { x: -110, y: 50, s: 0.9 });
        q += `<g transform="translate(140 -44) rotate(24)"><rect x="-34" y="-60" width="68" height="110" rx="14" fill="#fff" stroke="${FD.saltD}" stroke-width="6"/><rect x="-38" y="-78" width="76" height="26" rx="8" fill="${FD.saltD}"/>${ctext(0, 6, 'しお', { size: 26, w: 900, fill: FD.saltD })}</g>`;
        q += g(noSign(90), { x: 140, y: -44 }) + ctext(150, 96, 'いれない', { size: 40, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ ひとは うみの 水を のまない
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#dff1f7"/><path d="M -300 60 Q -200 30 -100 60 T 100 60 T 300 60 L 300 190 L -300 190 Z" fill="${FD.sea}"/>`;
        q += saltField(8, 97, -280, 90, 560, 80, t, { r: 10 });
        q += g(cup(150, 170, 1) + saltSq(-16, -50, 11) + saltSq(18, -90, 11, 1, 30), { x: -110, y: 20 }) + g(noSign(96), { x: -110, y: -60 });
        q += ctext(140, -90, 'うみの みずは', { size: 38, w: 900, fill: C.red }) + ctext(140, -40, 'のまない', { size: 44, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 826, { s: 0.62, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「さかなも のどが かわくの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
