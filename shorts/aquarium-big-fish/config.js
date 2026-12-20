// すいぞくかん ショート：縦の画面（1080×1920）用に描いた場面。道具（サメ・小さな 魚・むれ・ハタ・せの 高い 魚・えさ・かかりの 人）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const SURF = 560;   // 足場の ある ときの 水面
// たての 水そう。deck：上に かかりの 人の 足場。floor：手前に お客さんの ゆか
function tankV(t, { deck = false, floor = false, id = 'tv' } = {}) {
  const top = deck ? SURF : 0;
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${AQ.w1}"/><stop offset="1" stop-color="${AQ.w3}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 3; i++) { const x = 200 + i * 380 + Math.sin(t * 0.4 + i) * 30; s += `<path d="M ${x} ${top} L ${x + 130} ${top} L ${x - 70} 1150 L ${x - 280} 1150 Z" fill="#fff" opacity="0.08"/>`; }
  s += `<path d="M 0 1150 Q 300 1110 600 1150 T ${W} 1140 L ${W} 1920 L 0 1920 Z" fill="${AQ.sand}"/>`;
  [[120, 1156, 90, 50], [960, 1150, 110, 60]].forEach(([x, y, rx, ry]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${AQ.rock}"/>`; });
  for (let j = 0; j < 3; j++) { const sw = Math.sin(t * 1.2 + j) * 14; s += `<path d="M ${60 + j * 26} 1150 Q ${60 + j * 26 + sw} 1080 ${60 + j * 26 - sw * 0.6} ${1030 - j * 24}" fill="none" stroke="#3f9a63" stroke-width="12" stroke-linecap="round"/>`; }
  for (let i = 0; i < 8; i++) { const f = ((t * 0.09 + rnd(i, 31)) % 1), x = 80 + rnd(i, 32) * 920 + Math.sin(t * 2 + i) * 8; s += `<circle cx="${x.toFixed(0)}" cy="${(1140 - f * (1140 - top)).toFixed(0)}" r="${5 + rnd(i, 33) * 6}" fill="none" stroke="#fff" stroke-width="3" opacity="0.6"/>`; }
  if (deck) {
    s += `<rect width="${W}" height="${SURF}" fill="${AQ.deck}"/><rect y="${SURF - 32}" width="${W}" height="32" fill="${AQ.deckD}"/>`;
    s += `<path d="M 0 ${SURF} ${Array.from({ length: 14 }, (_, i) => `q 20 ${i % 2 ? -8 : 8} 40 0 t 40 0`).join(' ')} L ${W} ${SURF + 16} L 0 ${SURF + 16} Z" fill="${AQ.w1}"/>`;
  }
  if (floor) s += `<rect y="1190" width="${W}" height="730" fill="${AQ.floor}"/><rect y="1180" width="${W}" height="14" fill="#56687a"/>`;
  return s;
}
const signV = (x, y, kind) => `<line x1="${x}" y1="${SURF}" x2="${x}" y2="${y}" stroke="#7a8794" stroke-width="10"/><circle cx="${x}" cy="${y}" r="52" fill="#fff" stroke="${kind ? C.ochre : C.blueUi}" stroke-width="10"/>` +
  (kind ? `<path d="M ${x} ${y - 30} L ${x + 28} ${y + 20} L ${x - 28} ${y + 20} Z" fill="${C.yellow}" stroke="${C.ochre}" stroke-width="5" stroke-linejoin="round"/>` : `<circle cx="${x}" cy="${y}" r="26" fill="${C.blueUi}"/>`);
const kufuuV = (n, str, t, col, cx = 540) => pop(`<circle cx="0" cy="0" r="36" fill="${col}"/>` + text(0, 3, n, { size: 42, w: 900, fill: '#fff' }), t, 0.3, cx - (tw(str, 40, 900) + 110) / 2 + 10, 470) +
  g(`<rect x="${-(tw(str, 40, 900) + 52) / 2}" y="-36" width="${tw(str, 40, 900) + 52}" height="72" rx="36" fill="#fff" stroke="${col}" stroke-width="5"/>` + ctext(0, 2, str, { size: 40, w: 900, fill: col }), { x: cx + 44, y: 470, o: prog(t, 0.35, 0.3) });

window.SHORT = {
  words: ['水族館', 'サメ', '小さな魚', 'ごはん', '記録', 'おなかがいっぱい', '追いかけません', '決まった場所', 'はなれたところ', '丸のみ', '口に入らない'],
  capMax: 11,
  override: {
    // 1. 水族館の大きな水そう。サメのすぐそばを 小さな魚が すいすい。なのに どうして 食べられない？
    hook(t) {
      let out = tankV(t, { floor: true, id: 'th' });
      const sx = 260 + t * 18, sy = 640 + Math.sin(t * 0.8) * 12, fx = 520 + t * 22, fy = 900;
      out += school(1240 - t * 40, 1040, 1.9, -1, t, { col: AQ.o, colD: AQ.oD, n: 7 });
      out += shark(sx, sy, 2.8, 1, { t });
      out += school(fx, fy, 2.2, 1, t);
      out += tag(sx - 40, sy - 60, sx - 60, 470, 'サメ', win2(t, cue(0) + 1.6, cue(1) + 0.4), { col: AQ.sharkD, size: 44 });
      out += tag(fx - 100, fy + 40, 560, 1110, 'ちいさな さかな', win2(t, cue(0) + 3.4, cue(1) - 0.6), { col: AQ.yD, size: 40 });
      out += kidShow('B', t, 170, 1250, { s: 0.55, start: cue(1) - 0.6, n: 0, side: 'right', look: [8, -6], size: 34 });
      out += kidShow('S', t, 920, 1250, { s: 0.55, start: 0.4, n: 1, bubble: false, look: [-8, -6] });
      out += pop(text(0, 0, '？', { size: 200, w: 900, fill: '#fff', extra: `stroke="${AQ.w3}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(2) + 0.6, 860, 560);
      return out;
    },
    // 2. かかりの人が サメに決まって ごはんをあげて、食べたようすを記録。おなかが いっぱいのサメは、すばやい魚を わざわざ 追いかけない
    full(t) {
      let out = tankV(t, { deck: true, id: 'tf' });
      const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
      const KX = 950, BX = 820, BY1 = 780, S = 2.6, NOSE = 78 * S;
      const bt = i => cue(0) + d0 * (0.4 + 0.17 * i), eatT = i => bt(i) + 0.9;
      const full = clamp([0, 1, 2].reduce((a, i) => a + prog(t, eatT(i), 0.4), 0) / 3);
      const inK = eio(prog(t, cue(0) + d0 * 0.08, d0 * 0.27)), turn = t >= cue(1) - 0.4;
      const shx = turn ? BX - NOSE + 120 - (t - (cue(1) - 0.4)) * 5 : lerp(-260, BX - NOSE, inK), shy = BY1 + 6 + Math.sin(t * 1.2) * 5;
      const mo = !turn && [0, 1, 2].some(i => t > eatT(i) - 0.45 && t < eatT(i) + 0.12);
      const z1 = cue(1) + d1 * 0.3, z2 = cue(1) + d1 * 0.62;
      if (t > z1) out += school(1300 - (t - z1) * 420, 960, 2.1, -1, t, { col: AQ.b, colD: AQ.bD, n: 7 });
      if (t > z2) out += school(-120 + (t - z2) * 420, 1050, 2.1, 1, t, { col: AQ.o, colD: AQ.oD, n: 6 });
      out += shark(shx, shy, S, turn ? -1 : 1, { t, mouth: mo ? 'open' : 'closed', sleepy: turn ? 1 : 0, full });
      for (let i = 0; i < 3; i++) { const k = prog(t, bt(i), 0.9); if (k > 0 && k < 1) out += bait(BX + Math.sin(k * 9) * 6, lerp(SURF - 10, BY1 + 12, k * k), 2.4); }
      const arm = Math.max(...[0, 1, 2].map(i => win2(t, bt(i) - 0.35, bt(i) + 0.35, 0.25)));
      out += keeper(KX, SURF - 4, 0.7, -1, { arm });
      out += kufuuV('1', 'サメを おなか いっぱいに', t, C.blueUi, 430);
      const rO = win2(t, cue(0) + d0 * 0.4, cue(1) - 0.3);
      if (rO > 0) {
        let c = card(380, 300) + `<rect x="-60" y="-166" width="120" height="34" rx="10" fill="#8a6238"/>` + ctext(0, -96, 'きろく', { size: 44, w: 900, fill: AQ.keeperD });
        c += shark(-112, -18, 0.62, 1, {}) + ctext(-112, 34, 'サメ', { size: 30, w: 900, fill: AQ.sharkD });
        for (let i = 0; i < 3; i++) c += `<rect x="${-34 + i * 70}" y="-48" width="56" height="56" rx="10" fill="#f3efe4" stroke="#c9c2ae" stroke-width="3"/>` + g(bait(0, 0, 1.7) + g(check(1.1), { x: 8, y: 8 }), { x: -6 + i * 70, y: -20, o: prog(t, eatT(i), 0.25) });
        c += ctext(0, 96, 'たべた ようすを かく', { size: 34, w: 900, fill: C.ink });
        out += g(c, { x: 300, y: 1060, o: rO, s: 0.8 * lerp(0.94, 1, eo(rO)) });
      }
      out += tag(shx - 120, shy - 30, shx - 40, 660, 'まんぷく…', prog(t, cue(1) + 0.5, 0.3) * (turn ? 1 : 0), { col: AQ.sharkD, size: 42 });
      out += lab2(540, 1200, 'おいかけない', prog(t, cue(1) + d1 * 0.5, 0.3), { col: C.blueUi, size: 46 });
      out += kidShow('S', t, 930, 1250, { s: 0.5, start: cue(2) - 0.6, n: 0, side: 'left', size: 34 });
      return out;
    },
    // 3. サメは 1匹ずつ 決まった場所で ごはんをもらう練習。小さな魚には、サメから はなれたところで ごはん
    spot(t) {
      let out = tankV(t, { deck: true, id: 'ts' });
      const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
      const S = 2.3, NOSE = 78 * S, AX = 160, AY = 720, BX = 260, BY = 960;
      const aK = eio(prog(t, cue(0) + d0 * 0.2, 1.9)), bK = eio(prog(t, cue(0) + d0 * 0.34, 1.9));
      const BT = [['A', cue(0) + d0 * 0.6], ['B', cue(0) + d0 * 0.76], ['A', cue(1) + d1 * 0.1], ['B', cue(1) + d1 * 0.3]];
      const cnt = w => BT.filter(([k, st]) => k === w && t >= st + 0.75).length;
      const mo = w => BT.some(([k, st]) => k === w && t > st + 0.35 && t < st + 0.9);
      out += signV(AX, AY, 0) + signV(BX, BY, 1);
      const mvK = eo(prog(t, cue(1) + 0.2, 2.0));
      if (mvK > 0) out += school(lerp(1400, 930, mvK), 680, 2.0, -1, t, { n: 9 });
      if (t > cue(1) + 0.6) for (let i = 0; i < 12; i++) { const f = ((t * 0.5 + rnd(i, 41)) % 1); out += `<circle cx="${780 + rnd(i, 42) * 260}" cy="${SURF + 16 + f * 150}" r="6" fill="${AQ.o}" opacity="${1 - f}"/>`; }
      out += shark(lerp(1300, AX + 62 + NOSE, aK), AY + Math.sin(t * 1.3) * 4, S, -1, { t, mouth: mo('A') ? 'open' : 'closed', full: cnt('A') / 2 });
      out += shark(lerp(1400, BX + 62 + NOSE, bK), BY + Math.sin(t * 1.3 + 2) * 4, S, -1, { t: t + 2, mouth: mo('B') ? 'open' : 'closed', full: cnt('B') / 2 });
      BT.forEach(([k, st]) => { const q = prog(t, st, 0.75); if (q > 0 && q < 1) out += bait((k === 'A' ? AX : BX) + 70, lerp(SURF - 10, (k === 'A' ? AY : BY) + 16, q * q), 2.2); });
      out += keeper(960, SURF - 4, 0.7, -1, { arm: Math.max(...BT.map(([, st]) => win2(t, st - 0.3, st + 0.3, 0.2))) });
      out += g(kufuuV('2', '1ぴきずつ、きまった ばしょで', t, C.accent, 440), { o: 1 - prog(t, cue(1), 0.3) });
      out += lab2(540, 1200, 'じぶんの ばしょで ごはん', win2(t, cue(0) + d0 * 0.5, cue(1) - 0.2), { col: C.blueUi, size: 40 });
      out += lab2(450, 470, 'はなれた ところで ごはん', prog(t, cue(1) + d1 * 0.45, 0.3), { col: AQ.yD, size: 42 });
      out += kidShow('B', t, 940, 1250, { s: 0.5, start: cue(2) - 0.6, n: 0, side: 'left', size: 34 });
      return out;
    },
    // 4. えものを丸のみにする魚は、口に入らない大きさの魚を 飲みこめない
    size(t) {
      let out = tankV(t, { id: 'tz' });
      const d0 = cueE(0) - cue(0);
      const GX = 260, GY = 760, GS = 2.8, op = eio(prog(t, cue(0) + d0 * 0.15, 0.6));
      const mx = GX + 62 * GS + 26, mh = (10 + 24 * op) * GS / 2;
      out += grouper(GX, GY, GS, 1, { t, open: op });
      out += g(bracketV(mx, GY + 4 - mh, GY + 4 + mh), { o: prog(t, cue(0) + d0 * 0.25, 0.3) });
      out += lab2(GX + 40, GY + 170, 'くちの はば', prog(t, cue(0) + d0 * 0.28, 0.3), { col: C.red, size: 38 });
      const s1 = prog(t, cue(0) + d0 * 0.4, 0.4), s2 = prog(t, cue(0) + d0 * 0.6, 0.4);
      out += g(fish(800, 600, 3.6, -1, { t }) + bracketV(870, 600 - 33, 600 + 33, AQ.yD), { o: s1 });
      out += lab2(800, 690, 'はいる', prog(t, cue(0) + d0 * 0.45, 0.3), { col: AQ.yD, size: 38 });
      out += g(tallFish(780, 920, 4.0, -1, { t }) + bracketV(880, 920 - 104, 920 + 104, AQ.oD), { o: s2 });
      out += lab2(780, 1110, 'はいらない', prog(t, cue(0) + d0 * 0.66, 0.3), { col: C.red, size: 40 });
      out += g(`<circle cx="780" cy="920" r="150" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="26 16"/>`, { o: prog(t, cue(0) + d0 * 0.75, 0.3) });
      out += lab2(540, 1200, 'くちに はいらない おおきさを えらぶ', prog(t, cue(0) + d0 * 0.85, 0.3), { col: C.redUi, size: 38 });
      out += kufuuV('3', 'いっしょに くらす あいてを えらぶ', t, C.redUi);
      return out;
    },
  },
  outro(t) {
    let out = tankV(t, { floor: true, id: 'to' }) + shark(540, 760, 2.8, 1, { t, sleepy: 1, full: 1 }) + school(800, 960, 2.0, -1, t, { n: 6 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'サメに ごはんを', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'たっぷり あげている！', { size: 78, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('すいそうの ガラスは たたかないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
