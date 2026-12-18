// みのまわり図鑑 動画「かみは ずっと のびるのに、まつげは どうして みじかいの？」（まつげ）
// 出どころ：everyday-trivia trivia/nails-hair-eyelash.md（メモ：ideas/notes/eyelash-length.md）
// 色の約束：のびる じき＝みどり、とまる＝きいろ（おうど）、やすむ＝はいいろ、かみ・まつげ＝こげちゃ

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
const maru = (r = 46, col = C.accent) => `<circle r="${r}" fill="#fff"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * 0.26}"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

// ---------- まつげの道具 ----------
const EL = {
  skin: '#f6d6bd', skinLn: '#d9a888', cheek: '#f2a99a', hair: '#4b3226', hairHi: '#6a4a38', lash: '#2e211a',
  grow: '#4fa35a', growSoft: '#dcefd5', stop: '#d49a2e', stopSoft: '#f6e6c4', rest: '#8f969c', restSoft: '#e4e6e8',
  epi: '#efb79f', derm: '#f8d6c8', dermLn: '#e0a891', air: '#eef6fb', bulb: '#c9785f', papilla: '#d9453a',
  wall: '#fdf3e0', frame: '#c9a877', glass: '#e8f3f8', shirt: '#5f9e86', iris: '#6b4a2f',
};
// 2次ベジェの点と向き
const qpt = (P0, P1, P2, u) => [(1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1]];
const qtan = (P0, P1, P2, u) => [2 * (1 - u) * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]), 2 * (1 - u) * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1])];
// 大きな目（まん中が 0,0、はば 400）。lens：上まつげの長さ（数 または {l, col, o, dx, dy}）
function eyeBig(lens, { look = 0, lid = 1, w = 9, col = EL.lash } = {}) {
  const P0 = [-200, 0], P1 = [0, -150 * lid], P2 = [200, 0];
  let s = `<clipPath id="eyc${Math.round(lid * 100)}"><path d="M -200 0 Q 0 ${-150 * lid} 200 0 Q 0 ${120 * lid} -200 0 Z"/></clipPath>`;
  s += `<path d="M -200 0 Q 0 ${-150 * lid} 200 0 Q 0 ${120 * lid} -200 0 Z" fill="#fff"/>`;
  s += `<g clip-path="url(#eyc${Math.round(lid * 100)})"><circle cx="${look * 40}" cy="-6" r="70" fill="${EL.iris}"/><circle cx="${look * 40}" cy="-6" r="34" fill="#1e1d19"/><circle cx="${look * 40 - 22}" cy="-28" r="13" fill="#fff"/></g>`;
  s += `<path d="M -200 0 Q 0 ${-150 * lid} 200 0" fill="none" stroke="${EL.lash}" stroke-width="10" stroke-linecap="round"/><path d="M -200 0 Q 0 ${120 * lid} 200 0" fill="none" stroke="${EL.skinLn}" stroke-width="5"/>`;
  const n = lens.length;
  lens.forEach((v, i) => {
    const L = typeof v === 'number' ? { l: v } : v; if (!L || L.l <= 0.5 || (L.o ?? 1) <= 0.01) return;
    const u = 0.06 + 0.88 * i / (n - 1), [x, y] = qpt(P0, P1, P2, u), [tx, ty] = qtan(P0, P1, P2, u);
    const m = Math.hypot(tx, ty), nx = ty / m, ny = -tx / m; // 上むきの法線
    const sx = Math.sign(x) || 0, len = L.l;
    const bx = x + nx * len * 0.55 + sx * len * 0.12, by = y + ny * len * 0.55;
    const ex = x + nx * len + sx * len * 0.32, ey = y + ny * len - len * 0.18;
    s += g(`<path d="M ${x.toFixed(1)} ${y.toFixed(1)} Q ${bx.toFixed(1)} ${by.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${L.col || col}" stroke-width="${w}" stroke-linecap="round"/>`, { x: L.dx || 0, y: L.dy || 0, o: L.o ?? 1 });
  });
  return s;
}
// しょうめんの かお（かみが のびる）。あたまの まん中が 0,0
//   hair: かみの さきの y。lash: まつげの ながさ（eyeBig の 単位）
function faceFront(t, { hair = 120, lash = 34, mouth = 'smile', eyes = 'open' } = {}) {
  const bob = Math.sin(t * 2.2) * 3;
  let s = `<g transform="translate(0 ${bob.toFixed(1)})">`;
  // うしろの かみ
  s += `<path d="M -150 -10 Q -168 -176 0 -180 Q 168 -176 150 -10 L ${150 + Math.min(40, (hair - 120) * 0.1)} ${hair} Q 0 ${hair + 26} ${-150 - Math.min(40, (hair - 120) * 0.1)} ${hair} Z" fill="${EL.hair}"/>`;
  // からだ
  s += `<rect x="-26" y="100" width="52" height="70" fill="${EL.skin}"/><path d="M -200 600 L -200 260 Q -200 170 -100 160 L 100 160 Q 200 170 200 260 L 200 600 Z" fill="${EL.shirt}"/><path d="M -46 160 Q 0 210 46 160 Z" fill="#fffaf0"/>`;
  // まえの かみ（かたの まえに たれる）
  if (hair > 170) s += `<path d="M -150 0 Q -156 ${hair * 0.5} -140 ${hair} L -104 ${hair + 10} Q -118 ${hair * 0.5} -110 30 Z" fill="${EL.hair}"/><path d="M 150 0 Q 156 ${hair * 0.5} 140 ${hair} L 104 ${hair + 10} Q 118 ${hair * 0.5} 110 30 Z" fill="${EL.hair}"/>`;
  // かお
  s += `<ellipse cx="-122" cy="16" rx="18" ry="26" fill="${EL.skin}"/><ellipse cx="122" cy="16" rx="18" ry="26" fill="${EL.skin}"/><ellipse cx="0" cy="0" rx="120" ry="132" fill="${EL.skin}"/>`;
  s += `<path d="M -124 -20 Q -130 -150 0 -146 Q 130 -150 124 -20 Q 100 -84 40 -92 Q 8 -60 -30 -88 Q -96 -84 -124 -20 Z" fill="${EL.hair}"/><path d="M -60 -120 Q -20 -136 30 -126" fill="none" stroke="${EL.hairHi}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`;
  s += `<circle cx="-70" cy="52" r="20" fill="${EL.cheek}" opacity="0.55"/><circle cx="70" cy="52" r="20" fill="${EL.cheek}" opacity="0.55"/>`;
  const lens = [0.7, 0.85, 1, 1, 0.95, 0.85, 0.7].map(k => k * lash);
  [-48, 48].forEach((x, i) => {
    if (eyes === 'closed') s += `<path d="M ${x - 20} 10 Q ${x} 22 ${x + 20} 10" fill="none" stroke="${EL.lash}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<g transform="translate(${x} 10) scale(${i ? 0.105 : -0.105} 0.105)">${eyeBig(lens, { w: 18 })}</g>`;
  });
  s += mouth === 'o' ? `<ellipse cx="0" cy="76" rx="11" ry="14" fill="#8e3b33"/>` : mouth === 'flat' ? `<path d="M -16 76 Q 0 80 16 76" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/>` : `<path d="M -22 70 Q 0 92 22 70" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/>`;
  return s + `</g>`;
}
// けあな の だんめん（ひふの おもてが y=0。け の ねもと は y=depth）
//   len: ひふから 出た けの ながさ。depth: ねもとの ふかさ。phase: 'grow' | 'stop' | 'rest'。old: ぬける ふるい け {len, k}。nw: あたらしい け の ながさ
function follicle(t, { w = 640, h = 560, top = 200, len = 120, depth = 330, phase = 'grow', old = null, nw = 0, label = true } = {}) {
  const x0 = -w / 2, base = top, col = phase === 'grow' ? EL.grow : phase === 'stop' ? EL.stop : EL.rest;
  let s = `<clipPath id="flc"><rect x="${x0}" y="0" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#flc)">`;
  s += `<rect x="${x0}" y="0" width="${w}" height="${base}" fill="${EL.air}"/><rect x="${x0}" y="${base}" width="${w}" height="${h - base}" fill="${EL.derm}"/><rect x="${x0}" y="${base}" width="${w}" height="34" fill="${EL.epi}"/>`;
  s += `<line x1="${x0}" y1="${base}" x2="${x0 + w}" y2="${base}" stroke="${EL.dermLn}" stroke-width="4"/>`;
  // けあな（つつ）
  const by = base + depth;
  s += `<path d="M -30 ${base} L -30 ${by - 20} Q -54 ${by + 6} -40 ${by + 36} Q 0 ${by + 66} 40 ${by + 36} Q 54 ${by + 6} 30 ${by - 20} L 30 ${base} Z" fill="#f3c2b0" stroke="${EL.dermLn}" stroke-width="4" stroke-linejoin="round"/>`;
  // ねもとの ひかり（いまの じき の いろ）
  const gl = 0.5 + 0.2 * Math.sin(t * 4);
  s += `<circle cx="0" cy="${by + 22}" r="70" fill="${col}" opacity="${(0.35 * gl).toFixed(2)}" filter="url(#soft)"/>`;
  s += `<ellipse cx="0" cy="${by + 22}" rx="34" ry="30" fill="${EL.bulb}"/>`;
  if (phase === 'grow') s += `<ellipse cx="0" cy="${by + 36}" rx="14" ry="12" fill="${EL.papilla}"/>`;
  // ふるい け（ぬけて いく）
  if (old && old.k < 1) {
    const k = old.k, up = eio(k) * (old.len + 260), o = 1 - prog(k, 0.7, 0.3);
    s += g(`<rect x="-9" y="${-old.len}" width="18" height="${old.len + depth - 10}" rx="9" fill="${EL.hair}"/><ellipse cx="0" cy="${depth - 8}" rx="14" ry="16" fill="${EL.hair}"/>`, { x: k * 120, y: base - up, r: k * 40, o });
  }
  // いまの け
  if (len + depth > 0 && !(old && old.k < 1 && nw <= 0)) {
    const L = old ? nw : len;
    if (old) { if (nw > 0) s += `<rect x="-9" y="${by - 10 - (nw + 40)}" width="18" height="${nw + 40}" rx="9" fill="${EL.hair}"/>`; }
    else s += `<rect x="-9" y="${base - L}" width="18" height="${L + depth - 6}" rx="9" fill="${EL.hair}"/><rect x="-4" y="${base - L + 8}" width="5" height="${L + depth - 30}" rx="2" fill="${EL.hairHi}" opacity="0.6"/>`;
  }
  if (phase === 'grow' && !old) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; s += `<path d="M ${-56} ${by - u * 120} l 0 -26 m -9 11 l 9 -11 l 9 11" fill="none" stroke="${EL.grow}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="${(Math.sin(u * Math.PI)).toFixed(2)}"/>`; }
  s += `</g><rect x="${x0}" y="0" width="${w}" height="${h}" rx="26" fill="none" stroke="${C.line}" stroke-width="6"/>`;
  if (label) s += text(x0 + 24, base + 60, 'ひふ', { size: 30, w: 900, fill: EL.dermLn, anchor: 'start' }) + text(x0 + 24, 44, 'そと', { size: 30, w: 900, fill: C.muted, anchor: 'start' });
  return s;
}
// じきの チップ
const PH = [['のびる', EL.grow], ['とまる', EL.stop], ['やすむ', EL.rest]];
// まつげが のびて、とまって、ぬけて、はえかわる（ループ）。i ばんめの まつげの いま
function lashLife(t, i, { speed = 0.16, max = 56 } = {}) {
  const u = (t * speed + rnd(i, 4) ) % 1;
  // 0〜0.38 のびる、0.38〜0.9 とまって やすむ、0.9〜1 ぬける
  if (u < 0.38) return { l: max * (0.15 + 0.85 * u / 0.38) * (0.75 + 0.35 * rnd(i, 5)), col: EL.lash };
  if (u < 0.9) return { l: max * (0.75 + 0.35 * rnd(i, 5)), col: u > 0.6 ? '#6b5a50' : EL.lash };
  const k = (u - 0.9) / 0.1;
  return { l: max * (0.75 + 0.35 * rnd(i, 5)), col: '#6b5a50', o: 1 - k, dy: k * 160, dx: (rnd(i, 6) - 0.5) * 60 * k };
}
const OPTS = [['①', 'のびる きかんが、みじかいから'], ['②', 'まつげは、のびないから'], ['③', 'まばたきで、すりへるから']];
const wallBg = () => `<rect width="1920" height="1080" fill="${EL.wall}"/><rect x="0" y="830" width="1920" height="250" fill="#ead4b0"/><rect x="0" y="830" width="1920" height="10" fill="#d5b98c"/>`;
// 虫めがねの まる（中身は inner。まん中が 0,0）
const zoomCircle = (id, R, inner, { col = C.blueUi, bg = '#fffaf0' } = {}) =>
  `<clipPath id="${id}"><circle r="${R}"/></clipPath><circle r="${R}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle r="${R}" fill="none" stroke="${col}" stroke-width="16"/><path d="M ${-R * 0.78} ${-R * 0.46} A ${R * 0.9} ${R * 0.9} 0 0 1 ${-R * 0.4} ${-R * 0.8}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity="0.8"/>`;
const calIcon = (str, { col = C.redUi, size = 38 } = {}) => `<rect x="-62" y="-56" width="124" height="118" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-62" y="-56" width="124" height="34" rx="14" fill="${col}"/><rect x="-62" y="-36" width="124" height="14" fill="${col}"/><circle cx="-30" cy="-58" r="7" fill="${C.ink}"/><circle cx="30" cy="-58" r="7" fill="${C.ink}"/>` + ctext(0, 22, str, { size: fit(str, 108, size, 900), w: 900 });

// 1. つかみ：かみは どんどん のびる。でも まつげは みじかい まま
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = wallBg() + topBadge();
    // かがみ（なかに おねえちゃんの かお）
    const FX = 560, FY = 330, grow = eio(prog(t, c0 + 0.6, Math.max(2, cueE(0) - c0 - 0.6)));
    const hair = lerp(118, 560, grow);
    let m = `<clipPath id="mrc"><rect x="-260" y="-300" width="520" height="680" rx="40"/></clipPath><rect x="-260" y="-300" width="520" height="680" rx="40" fill="${EL.glass}"/>`;
    m += `<g clip-path="url(#mrc)">${g(faceFront(t, { hair, lash: 34, mouth: t > c1 ? 'flat' : 'smile' }), { y: -30 })}</g><rect x="-260" y="-300" width="520" height="680" rx="40" fill="none" stroke="${EL.frame}" stroke-width="22"/>`;
    out += pop(m, t, 0.3, FX, FY + 60, { d: 0.6 });
    // かみ：どんどん のびる
    const aO = win(t, c0 + 1.0, c1 + 0.4, 0.3);
    if (aO > 0) {
      out += g(arrow2(FX + 210, FY + 70, FX + 210, Math.min(FY + 370, FY + 60 + lerp(40, 520, grow) - 30), EL.grow, 12), { o: aO });
      out += g(lab(FX + 520, FY + 260, 'かみ：どんどん のびる', 1, { col: EL.grow, size: 44 }), { o: aO });
      // はさみに ばつ（きらずに）
      out += g(`<g transform="rotate(-30)"><circle cx="-26" cy="40" r="20" fill="none" stroke="${C.ink}" stroke-width="8"/><circle cx="26" cy="40" r="20" fill="none" stroke="${C.ink}" stroke-width="8"/><path d="M -14 24 L 22 -60 M 14 24 L -22 -60" stroke="${C.muted}" stroke-width="10" stroke-linecap="round"/></g>` + g(batsu(30), { x: 44, y: -40 }), { x: FX + 420, y: FY - 40, o: aO * prog(t, c0 + 1.4, 0.3) });
    }
    // まつげを 大きく
    const ZX = 1300, ZY = 330, ZR = 220, eo1 = prog(t, c1 - 0.1, 0.4);
    if (eo1 > 0) {
      out += g(`<line x1="${FX - 30}" y1="${FY - 20}" x2="${ZX - ZR + 20}" y2="${ZY - 120}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><line x1="${FX - 30}" y1="${FY + 20}" x2="${ZX - ZR + 20}" y2="${ZY + 120}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><circle cx="${FX - 48}" cy="${FY + 10}" r="34" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`, { o: eo1 * 0.8 });
      const lens = [26, 34, 40, 44, 42, 36, 30, 24, 20].map(v => v * 1.3);
      out += pop(zoomCircle('zel', ZR, g(eyeBig(lens, { look: Math.sin(t * 0.8) * 0.3 }), { y: 40, s: 1.05 }) + `<rect x="${-ZR}" y="140" width="${2 * ZR}" height="200" fill="${EL.skin}" opacity="0"/>`, { bg: EL.skin }), t, c1 - 0.1, ZX, ZY);
      out += pop(lab(0, 0, 'まつげ：みじかい まま', 1, { col: EL.lash, size: 44 }), t, c1 + 0.9, ZX, ZY + ZR + 56);
    }
    out += kidShow('B', t, 1760, 850, { s: 0.5, start: c1 + 0.6, n: 0, look: [-6, -2], bubble: false }) + talkBubble('B', 1430, 770, 1712, 712);
    out += kidShow('S', t, 1000, 850, { s: 0.48, start: c3 - 0.6, n: 1, bubble: false, pose: 'think', mouth: 'flat', look: [6, -4] });
    out += pop(text(0, 0, '？', { size: 140, w: 900, fill: C.ochre }), t, c3 + 1.6, 960, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">かみは ずっと のびるのに</text>`, { x: 960, y: 350, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${EL.grow}">まつげ</tspan>は どうして みじかいの？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(zoomCircle('zti', 150, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 30, s: 0.62 }), { bg: EL.skin }), t, t0 + 1.6, 960, 740);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'まつげが みじかい わけは？';
    out += pop(text(0, 0, q, { size: 64, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(zoomCircle('zgu', 150, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2), { look: Math.sin(t) * 0.5 }), { y: 30, s: 0.62 }), { bg: EL.skin }) + text(190, -110, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 380);
    out += kidShow('S', t, 1760, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. のびる はやさ：まつげも まいにち のびる。はやさは そんなに ちがわない
SCENES.push({
  id: 'speed',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg() + topBadge();
    // A：まつげも まいにち のびる（ひにちが すすむ と すこし ずつ のびる）
    const aO = 1 - prog(t, c1 - 0.4, 0.5);
    if (aO > 0) {
      const day = Math.min(5, Math.floor(prog(t, c0 + 0.6, 3.4) * 5) + 1), gk = prog(t, c0 + 0.6, 3.4);
      const lens = [22, 28, 32, 34, 33, 30, 26, 22, 18].map(v => v * (1.1 + gk * 0.35));
      let a = zoomCircle('zsp', 300, g(eyeBig(lens), { y: 40, s: 1.1 }), { bg: EL.skin });
      out += g(pop(a, t, 0.2, 0, 0), { x: 760, y: 450, o: aO });
      out += g(pop(calIcon(day + 'にちめ', { size: 32 }), t, c0 + 0.5, 0, 0), { x: 1320, y: 330, o: aO });
      out += g(pop(lab(0, 0, 'まいにち すこしずつ のびる', 1, { col: EL.grow, size: 44 }), t, c0 + 1.4, 0, 0), { x: 1380, y: 520, o: aO });
      out += g(arrow2(1080, 420, 1080, 300, EL.grow, 12), { o: aO * win(t, c0 + 1.0, c1, 0.3) * (0.6 + 0.4 * Math.sin(t * 5)) });
    }
    // B：いちにちに のびる ながさ（ぼう）と、けの ながさ
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = card(820, 560) + text(0, -235, 'いちにちに のびる ながさ', { size: 42, w: 900 }) + text(0, -190, '（とても おおきく して います）', { size: 28, w: 700, fill: C.muted });
      const S = 950, B0 = 220; // 1ミリ = 1500px（とても 大きく）
      const k1 = eo(prog(t, c1 + 0.8, 0.9)), k2 = eo(prog(t, c1 + 3.4, 0.9));
      b += `<line x1="-300" y1="${B0}" x2="300" y2="${B0}" stroke="${C.ink}" stroke-width="5"/>`;
      b += `<rect x="-200" y="${B0 - 0.12 * S * k1}" width="70" height="${0.12 * S * k1}" rx="12" fill="${EL.lash}"/>` + text(-165, B0 + 40, 'まつげ', { size: 38, w: 900 });
      b += g(text(-165, B0 - 0.12 * S - 40, 'やく 0.12ミリ', { size: 36, w: 900, fill: EL.lash }), { o: prog(t, c1 + 1.4, 0.3) });
      b += `<rect x="130" y="${B0 - 0.3 * S * k2}" width="70" height="${0.3 * S * k2}" rx="12" fill="${EL.hair}"/>` + text(165, B0 + 40, 'かみ', { size: 38, w: 900 });
      b += g(text(165, B0 - 0.3 * S - 40, 'やく 0.3ミリ', { size: 36, w: 900, fill: EL.hair }), { o: prog(t, c1 + 4.0, 0.3) });
      const bx = lerp(960, 520, eio(prog(t, c2 - 0.2, 0.8)));
      out += g(pop(b, t, c1 - 0.3, 0, 0), { x: bx, y: 480, o: bO });
      // けの ながさ は とても ちがう
      const rO = prog(t, c2 + 0.4, 0.5);
      if (rO > 0) {
        let r = card(780, 560) + text(0, -235, 'のびた けの ながさ', { size: 42, w: 900 });
        const hk = eo(prog(t, c2 + 1.0, 1.4));
        r += `<line x1="-300" y1="190" x2="300" y2="190" stroke="${C.ink}" stroke-width="5"/>`;
        r += `<rect x="-200" y="${190 - 14}" width="70" height="14" rx="6" fill="${EL.lash}"/>` + text(-165, 234, 'まつげ', { size: 38, w: 900 });
        r += `<rect x="130" y="${190 - 360 * hk}" width="70" height="${360 * hk}" rx="12" fill="${EL.hair}"/>` + text(165, 234, 'かみ', { size: 38, w: 900 });
        r += pop(lab(0, 0, 'とても ちがう！', 1, { col: C.red, size: 40 }), t, c2 + 2.6, -40, -120);
        out += g(pop(r, t, c2 + 0.4, 0, 0), { x: 1400, y: 480, o: rO });
        out += pop(lab(0, 0, 'はやさは そんなに ちがわない', 1, { col: C.accent, size: 38 }), t, c2 + 0.8, 520, 800);
      }
      out += kidShow('K', t, 1060, 860, { s: 0.6, start: cue(3) - 0.6, n: 0, end: c4 + 0.5, bubble: false }) + talkBubble('K', 1400, 800, 1112, 752);
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c4 + 0.4, 1100, 520);
    }
    return out;
  },
});

// 4. けの いっしょう：のびる → とまる → やすむ → ぬけて あたらしい け
SCENES.push({
  id: 'cycle',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const cStop = c1 + (cueE(1) - c1) * 0.52;
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'けの いっしょう', { size: 64, w: 900 }), t, c0 + 0.2, 560, 170);
    // じき
    const ph = t < cStop ? 0 : t < c2 ? 1 : 2;
    const phase = ['grow', 'stop', 'rest'][ph];
    // のびる：け が のびる、とまる：そのまま、やすむ：ねもとが あがる、ぬける：ふるい けが ぬけて あたらしい けが のびる
    const gl = eo(prog(t, c1 + 0.3, cStop - c1 - 0.3));
    const rise = eio(prog(t, c2 + 0.4, 1.6));
    const len = lerp(60, 260, gl), depth = lerp(300, 170, rise);
    const shed = prog(t, c3 + 0.8, 2.4), nwk = prog(t, c3 + 2.2, 3.0);
    const isShed = t > c3 + 0.6;
    let f = follicle(t, { len, depth: isShed ? lerp(170, 300, eio(prog(t, c3 + 1.6, 1.4))) : depth, phase: isShed ? (nwk > 0 ? 'grow' : 'rest') : phase, old: isShed ? { len, k: shed } : null, nw: lerp(-40, 160, eo(nwk)) });
    out += pop(f, t, c0 + 0.4, 560, 230);
    out += g(tag(560, 230 + 200 + (isShed ? 300 : depth) + 22, 1000, 640, 'ねもと', 1, { col: EL.bulb, size: 36 }), { o: prog(t, c1 + 0.6, 0.3) * (1 - prog(t, c3 - 0.2, 0.3)) });
    // じきの チップ（いまの じきに わく）
    const chipY = [340, 500, 660];
    PH.forEach(([s, col], i) => {
      const st = i === 0 ? c1 : i === 1 ? cStop : c2;
      const on = (!isShed && i === ph) || (isShed && i === 0 && nwk > 0);
      const w = 360;
      let ch = `<rect x="${-w / 2}" y="-56" width="${w}" height="112" rx="56" fill="${on ? col : '#fff'}" stroke="${col}" stroke-width="8"/>` + ctext(0, 3, s, { size: 52, w: 900, fill: on ? '#fff' : col });
      out += pop(ch, t, st, 1340, chipY[i]);
      if (i < 2) out += g(arrow2(1340, chipY[i] + 62, 1340, chipY[i + 1] - 62, C.muted, 8), { o: prog(t, i === 0 ? cStop : c2, 0.3) });
    });
    // やすむ → ぬけて あたらしい け（もどる やじるし）
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      out += g(`<path d="M 1530 660 Q 1680 500 1530 340" fill="none" stroke="${EL.grow}" stroke-width="10" stroke-linecap="round"/>` + arrow2(1560, 380, 1530, 340, EL.grow, 10), { o: bO });
      out += pop(lab(0, 0, 'ぬけて、あたらしい けが はえる', 1, { col: EL.grow, size: 38 }), t, c3 + 0.6, 1340, 800);
    }
    out += pop(lab(0, 0, 'ねもとに のこった まま', 1, { col: EL.rest, size: 34 }), t, c2 + 1.6, 1340, 800, { end: c3 + 0.4 });
    return out;
  },
});

// 5. のびる じき：かみは 2〜6ねん、まつげは やく 34にち（ひとまわり やく 90にち）
SCENES.push({
  id: 'period',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const X0 = 380, YR = 240; // 1ねん
    // かみの れつ
    const hO = prog(t, c0 - 0.2, 0.4) * (1 - prog(t, c3 - 0.7, 0.4));
    if (hO > 0) {
      let h = '';
      h += g(faceFront(t, { hair: lerp(118, 360, eo(prog(t, c0 + 0.6, 3))), lash: 30 }), { x: 170, y: 270, s: 0.42 });
      h += lab(170, 470, 'かみ', 1, { size: 40 });
      h += `<line x1="${X0}" y1="300" x2="${X0 + YR * 6}" y2="300" stroke="${C.line}" stroke-width="44" stroke-linecap="round"/>`;
      const gk = eo(prog(t, c0 + 0.6, 2.6));
      // 2〜6ねん（はんい）
      h += `<line x1="${X0}" y1="300" x2="${X0 + YR * 2 * gk}" y2="300" stroke="${EL.grow}" stroke-width="44" stroke-linecap="round"/>`;
      const rk = eo(prog(t, c0 + 2.4, 1.6));
      if (rk > 0) h += `<line x1="${X0 + YR * 2}" y1="300" x2="${X0 + YR * (2 + 4 * rk)}" y2="300" stroke="${EL.grow}" stroke-width="44" stroke-linecap="round" stroke-dasharray="2 22" opacity="0.9"/><line x1="${X0 + YR * 2}" y1="300" x2="${X0 + YR * (2 + 4 * rk)}" y2="300" stroke="${EL.grow}" stroke-width="44" stroke-linecap="round" opacity="0.45"/>`;
      for (let y = 0; y <= 6; y++) h += `<line x1="${X0 + YR * y}" y1="336" x2="${X0 + YR * y}" y2="354" stroke="${C.muted}" stroke-width="4"/>` + text(X0 + YR * y, 384, y ? y + 'ねん' : '0', { size: 30, w: 700, fill: C.muted });
      h += pop(lab(0, 0, 'のびる じき：2〜6ねん', 1, { col: EL.grow, size: 42 }), t, c0 + 2.6, X0 + YR * 4, 220);
      h += pop(lab(0, 0, 'なんねんも のびる → ながく なる', 1, { col: C.ink, size: 36 }), t, c1 + 0.4, X0 + YR * 3, 470);
      out += g(h, { o: hO });
      // まつげの れつ（おなじ ものさし）
      const lO = prog(t, c2 - 0.3, 0.4);
      if (lO > 0) {
        let l = zoomCircle('zpl', 80, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 24, s: 0.34 }), { bg: EL.skin, col: EL.lash }) ;
        l = g(l, { x: 170, y: 640 }) + text(170, 760, 'まつげ', { size: 42, w: 900 });
        l += `<line x1="${X0}" y1="640" x2="${X0 + YR * 6}" y2="640" stroke="${C.line}" stroke-width="44" stroke-linecap="round"/>`;
        const lk = eo(prog(t, c2 + 0.6, 0.8));
        l += `<rect x="${X0 - 22}" y="618" width="${22 + YR * 34 / 365 * lk}" height="44" rx="22" fill="${EL.grow}"/>`;
        l += g(`<circle cx="${X0 + 8}" cy="640" r="46" fill="none" stroke="${C.red}" stroke-width="7"/>` + tag(X0 + 8, 594, X0 + 260, 540, 'やく 34にち', 1, { col: EL.grow, size: 40 }), { o: prog(t, c2 + 1.4, 0.3) });
        l += pop(lab(0, 0, 'ひとつき くらいで とまる', 1, { col: C.red, size: 40 }), t, c2 + 3.4, X0 + YR * 3.6, 560);
        out += g(l, { o: lO });
      }
    }
    // まつげの ひとまわり（やく 90にち）
    const rO = prog(t, c3 - 0.35, 0.4);
    if (rO > 0) {
      const CX = 700, CY = 520, R = 250, A = 34 / 90;
      const arc = (a0, a1, col, w = 70) => { const p0 = [CX + R * Math.sin(a0 * 2 * Math.PI), CY - R * Math.cos(a0 * 2 * Math.PI)], p1 = [CX + R * Math.sin(a1 * 2 * Math.PI), CY - R * Math.cos(a1 * 2 * Math.PI)]; return `<path d="M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A ${R} ${R} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}"/>`; };
      let r = `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${C.line}" stroke-width="70"/>`;
      const k = prog(t, c3 + 0.3, 5.0);
      r += arc(0, Math.max(0.001, Math.min(A, k)), EL.grow);
      if (k > A) r += arc(A, Math.min(0.999, k), EL.rest);
      // いまの いち
      const a = Math.min(0.999, k) * 2 * Math.PI;
      r += `<circle cx="${CX + R * Math.sin(a)}" cy="${CY - R * Math.cos(a)}" r="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`;
      r += text(CX, CY - 40, 'ひとまわり', { size: 44, w: 900 }) + text(CX, CY + 30, 'やく 90にち', { size: 64, w: 900, fill: C.accent }) + text(CX, CY + 96, '（3かげつ くらい）', { size: 32, w: 700, fill: C.muted });
      r += g(lab(CX + 330, CY - 210, 'のびる 34にち', 1, { col: EL.grow, size: 38 }), { o: prog(t, c3 + 0.6, 0.3) });
      r += g(lab(CX - 340, CY + 220, 'やめて、やすむ', 1, { col: EL.rest, size: 38 }), { o: prog(t, c3 + 2.4, 0.3) });
      r += g(lab(CX - 300, CY - 230, 'はえかわる', 1, { col: C.accent, size: 38 }), { o: prog(t, c3 + 5.2, 0.3) });
      out += g(r, { o: rO });
      // まつげが はえかわる 目
      const lens = Array.from({ length: 11 }, (_, i) => lashLife(t, i, { speed: 0.2, max: 60 }));
      out += pop(zoomCircle('zpr', 230, g(eyeBig(lens), { y: 40, s: 0.9 }), { bg: EL.skin }), t, c3 + 0.8, 1440, 500);
    }
    return out;
  },
});

// 6. のびる じきで ながさが きまる：まつげ やく 4ミリ、かみ 40センチ いじょう
SCENES.push({
  id: 'length',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c4 - 0.5, 0.5);
    if (aO > 0) {
      let a = '';
      // しき
      a += pop(`<rect x="-640" y="-56" width="1280" height="112" rx="56" fill="${C.ochreSoft}"/>` + ctext(0, 3, 'のびる ながさ ＝ いちにちの ぶん × のびる ひにち', { size: 44, w: 900, fill: C.ochre }), t, c0 + 0.4, 960, 200);
      // まつげ
      const r1 = prog(t, c1 - 0.2, 0.4);
      if (r1 > 0) {
        let p = text(-560, 0, 'まつげ', { size: 44, w: 900, anchor: 'start' }) + text(-380, 0, '0.12ミリ × 34にち', { size: 44, w: 700, anchor: 'start' });
        p += g(text(60, 0, '＝ やく 4ミリ', { size: 52, w: 900, fill: EL.grow, anchor: 'start' }), { o: prog(t, c1 + 2.6, 0.3) });
        p += g(lab(520, 0, 'けいさん', 1, { col: C.muted, size: 28 }), { o: prog(t, c1 + 3.0, 0.3) });
        a += g(p, { x: 960, y: 340, o: r1 });
      }
      const r2 = prog(t, c2 - 0.2, 0.4);
      if (r2 > 0) {
        let p = text(-560, 0, 'かみ', { size: 44, w: 900, anchor: 'start' }) + text(-380, 0, '0.3ミリ × 4ねん', { size: 44, w: 700, anchor: 'start' });
        p += g(text(60, 0, '＝ 40センチ いじょう', { size: 52, w: 900, fill: EL.hair, anchor: 'start' }), { o: prog(t, c2 + 2.8, 0.3) });
        p += g(lab(720, 0, 'けいさん', 1, { col: C.muted, size: 28 }), { o: prog(t, c2 + 3.2, 0.3) });
        a += g(p, { x: 960, y: 450, o: r2 });
      }
      // ものさし（おなじ わりあい）
      const sO = prog(t, c1 + 2.8, 0.4);
      if (sO > 0) {
        const X0 = 260, PX = 1400 / 42; // 1センチ
        let s = `<rect x="${X0 - 20}" y="560" width="${PX * 42 + 40}" height="60" rx="10" fill="#f6e9c8" stroke="${C.ochre}" stroke-width="4"/>`;
        for (let c = 0; c <= 42; c++) s += `<line x1="${X0 + c * PX}" y1="560" x2="${X0 + c * PX}" y2="${c % 10 ? 580 : 600}" stroke="${C.ochre}" stroke-width="${c % 10 ? 2 : 4}"/>` + (c % 10 ? '' : text(X0 + c * PX, 640 - 2, c + 'センチ', { size: 24, w: 700, fill: C.ochre }));
        // まつげ 4ミリ
        s += `<rect x="${X0}" y="700" width="${0.4 * PX}" height="16" rx="8" fill="${EL.lash}"/>` + text(X0 + 50, 712, 'まつげ', { size: 30, w: 900, anchor: 'start' });
        s += g(`<circle cx="${X0 + 7}" cy="708" r="40" fill="none" stroke="${C.red}" stroke-width="6"/>`, { o: prog(t, c1 + 3.6, 0.3) });
        // かみ
        const hk = eo(prog(t, c2 + 3.0, 1.8));
        if (hk > 0) s += `<path d="M ${X0} 800 Q ${X0 + 42 * PX * hk * 0.5} ${800 - 16 * Math.sin(t * 2)} ${X0 + 42 * PX * hk} 800" fill="none" stroke="${EL.hair}" stroke-width="16" stroke-linecap="round"/>` + g(text(X0 - 10, 750 + 100, 'かみ', { size: 30, w: 900, anchor: 'start' }), { o: hk });
        a += g(s, { o: sO });
      }
      out += g(a, { o: aO });
      out += kidShow('S', t, 1780, 860, { s: 0.46, start: cue(3) - 0.7, n: 0, end: c4, bubble: false }) + talkBubble('S', 1420, 700, 1748, 694);
    }
    // まつげは、ながく なる まえに ぬけて、つぎの まつげに
    const bO = prog(t, c4 - 0.3, 0.5);
    if (bO > 0) {
      const lens = Array.from({ length: 11 }, (_, i) => lashLife(t, i, { speed: 0.24, max: 64 }));
      out += g(pop(zoomCircle('zle', 320, g(eyeBig(lens), { y: 50, s: 1.2 }), { bg: EL.skin }), t, c4 - 0.3, 0, 0), { x: 760, y: 450, o: bO });
      out += pop(lab(0, 0, 'ながく なる まえに', 1, { col: EL.stop, size: 42 }), t, c4 + 1.2, 1460, 300);
      out += pop(lab(0, 0, 'ぬけて', 1, { col: EL.rest, size: 42 }), t, c4 + 3.0, 1460, 430);
      out += pop(lab(0, 0, 'つぎの まつげに かわる', 1, { col: EL.grow, size: 42 }), t, c4 + 4.4, 1460, 560);
      out += g(arrow2(1460, 335, 1460, 395, C.muted, 7) + arrow2(1460, 465, 1460, 525, C.muted, 7), { o: prog(t, c4 + 3.0, 0.3) });
    }
    return out;
  },
});

// 7. しらべた けんきゅう：おとなの おんなの ひと 29にん、4にんは 9かげつ まいしゅう
SCENES.push({
  id: 'study',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    // カメラで まつげを うつす
    const cam = `<rect x="-120" y="-80" width="240" height="160" rx="22" fill="#4a4f55"/><rect x="-70" y="-108" width="80" height="34" rx="8" fill="#4a4f55"/><circle cx="0" cy="0" r="58" fill="#2b2f33" stroke="#8f969c" stroke-width="10"/><circle cx="0" cy="0" r="30" fill="#3c6a8a"/><circle cx="-12" cy="-12" r="10" fill="#fff" opacity="0.6"/>`;
    const flash = win(t, c0 + 4.0, c0 + 4.4, 0.1);
    let a = g(cam, { x: 0, y: 0 }) + `<circle cx="-90" cy="-60" r="16" fill="#fff6b0" opacity="${flash}"/>`;
    out += pop(a, t, c0 + 0.4, 420, 380);
    out += pop(zoomCircle('zst', 200, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 30, s: 0.8 }), { bg: EL.skin }), t, c0 + 0.8, 900, 380);
    out += g(arrow2(560, 380, 680, 380, C.muted, 8), { o: prog(t, c0 + 1.0, 0.3) });
    out += `<rect width="1920" height="1080" fill="#fff" opacity="${0.5 * flash}"/>`;
    // 29にん
    const pO = prog(t, c0 + 1.2, 0.4);
    if (pO > 0) {
      let p = text(0, -150, 'おとなの おんなの ひと 29にん', { size: 40, w: 900 });
      for (let i = 0; i < 29; i++) {
        const x = -280 + (i % 10) * 62, y = -70 + Math.floor(i / 10) * 92, on = prog(t, c0 + 1.6 + i * 0.06, 0.2), hi = i < 4 ? prog(t, c1 + 0.4, 0.3) : 0;
        p += g(`<circle cx="0" cy="-16" r="18" fill="${mix('#c9b48a', C.red, hi)}"/><rect x="-18" y="6" width="36" height="40" rx="14" fill="${mix('#c9b48a', C.red, hi)}"/>`, { x, y, o: on });
      }
      out += g(p, { x: 1460, y: 330, o: pO });
    }
    // 4にんは 9かげつ まいしゅう
    const cO = prog(t, c1 - 0.2, 0.4);
    if (cO > 0) {
      const wk = Math.min(39, Math.floor(prog(t, c1 + 0.6, 5.0) * 39) + 1);
      let c = g(calIcon(wk + 'しゅうめ', { col: C.accent, size: 28 }), { x: -260, s: 1.1 });
      c += text(-120, -20, '4にんは、9かげつ', { size: 42, w: 900, fill: C.red, anchor: 'start' }) + text(-120, 40, 'まいしゅう しゃしんを とった', { size: 42, w: 900, anchor: 'start' });
      out += g(pop(c, t, c1 - 0.2, 0, 0), { x: 1250, y: 720, o: cO });
    }
    return out;
  },
});

// 8. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['まつげも まいにち のびる', EL.grow], ['かみは 2〜6ねん', EL.hair], ['まつげは やく 34にち', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'かがみで、じぶんの まつげを みる', C.ink, c1],
        [okIcon(), 'ながい まつげと みじかい まつげを さがす', C.ink, c2],
        [okIcon(), 'みじかいのは、のびている とちゅう かも', C.accent, c3],
        [warnIcon(0.5), 'まつげは ぬかない', C.red, c4],
        [warnIcon(0.5), 'めを こすらない', C.red, c4 + 1.8],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1000, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 96); });
      // 絵：かがみ と まつげ
      let p = card(560, 600, { fill: '#fff' });
      const p1 = win(t, c1 - 0.2, c2 + 0.2, 0.3);
      if (p1 > 0) {
        let q = `<clipPath id="lkm"><rect x="-200" y="-250" width="400" height="460" rx="30"/></clipPath><rect x="-200" y="-250" width="400" height="460" rx="30" fill="${EL.glass}"/><g clip-path="url(#lkm)">${g(faceFront(t, { hair: 200, lash: 34 }), { y: -40, s: 0.95 })}</g><rect x="-200" y="-250" width="400" height="460" rx="30" fill="none" stroke="${EL.frame}" stroke-width="16"/>`;
        q += ctext(0, 260, 'かがみで みる', { size: 38, w: 900 });
        p += g(q, { o: p1 });
      }
      const p2 = prog(t, c2 - 0.1, 0.3) * (1 - prog(t, c4 - 0.3, 0.3));
      if (p2 > 0) {
        const lens = [44, 18, 50, 54, 26, 52, 12, 46, 40];
        let q = g(zoomCircle('zlk', 230, g(eyeBig(lens), { y: 50, s: 0.95 }), { bg: EL.skin }), { y: -30 });
        q += g(`<circle cx="-125" cy="-40" r="30" fill="none" stroke="${C.red}" stroke-width="6"/><circle cx="84" cy="-56" r="30" fill="none" stroke="${C.red}" stroke-width="6"/>`, { o: prog(t, c3 + 0.2, 0.3) });
        q += ctext(0, 260, t < c3 ? 'ながい・みじかい' : 'のびている とちゅう？', { size: 38, w: 900, fill: t < c3 ? C.ink : C.accent });
        p += g(q, { o: p2 });
      }
      const p3 = prog(t, c4 - 0.3, 0.3);
      if (p3 > 0) {
        let q = g(zoomCircle('zlk2', 200, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 30, s: 0.8 }), { bg: EL.skin }), { y: -40 });
        q += g(batsu(46), { x: 170, y: -200, o: prog(t, c4 + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.4, 0.3))) });
        q += ctext(0, 260, t < c4 + 1.8 ? 'ぬかない' : 'こすらない', { size: 40, w: 900, fill: C.red });
        p += g(q, { o: p3 });
      }
      b += pop(p, t, c1 + 0.3, 1580, 520);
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
    out += g(text(0, 0, 'くわしくは サイトの「まつげは どうして みじかいまま とまるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
