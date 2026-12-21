// はなみずの いろ ショート：縦の画面（1080×1920）用に描いた場面。道具（かぜの子の顔・ティッシュ・ウイルス・白血球・細菌）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// 縦の「鼻の中を大きくした絵」（下が鼻の中のかべ、その上に鼻水）
const VP = { x: 50, y: 500, w: 980, h: 640 }, VWY = VP.y + VP.h - 100;
function nosePanelV(t, { k = 0, inner = '' } = {}) {
  const { x, y, w, h } = VP, col = mucusCol(k);
  let o = `<clipPath id="vpc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36"/></clipPath>`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="${MC.cav}" filter="url(#shadow)"/><g clip-path="url(#vpc)">`;
  let d = `M ${x} ${VWY + 10} L ${x} ${y - 30}`;
  for (let i = 0; i <= 16; i++) d += ` L ${F1(x + w * i / 16)} ${F1(y - 30 + Math.sin(i * 0.9 + t * 1.6) * 10)}`;
  d += ` L ${x + w} ${VWY + 10} Z`;
  o += `<path d="${d}" fill="${col}" opacity="0.92"/>`;
  for (let i = 0; i < 12; i++) {
    const yy = y + 40 + i * 44 + rnd(i, 33) * 16; if (yy > VWY - 16) continue;
    const xx = x + (((rnd(i, 31) * w - t * 16 * (0.7 + rnd(i, 32) * 0.6)) % w) + w) % w;
    o += `<line x1="${F1(xx)}" y1="${F1(yy)}" x2="${F1(xx + 60)}" y2="${F1(yy)}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.4"/>`;
  }
  o += inner;
  o += `<rect x="${x}" y="${VWY}" width="${w}" height="100" fill="${MC.wall}"/>`;
  for (let i = 0; i < 9; i++) o += `<rect x="${x + 5 + i * 111}" y="${VWY + 8}" width="101" height="130" rx="22" fill="#f9d6d1" stroke="${MC.wallDk}" stroke-width="4"/><circle cx="${x + 55 + i * 111}" cy="${VWY + 58}" r="15" fill="${MC.wallDk}" opacity="0.7"/>`;
  o += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="none" stroke="#fff" stroke-width="10"/>`;
  return o;
}
// 白血球のいる場所（4列×3段）とウイルス
const CELLV = Array.from({ length: 12 }, (_, i) => [VP.x + 140 + (i % 4) * 236 + rnd(i, 41) * 40, VP.y + 120 + Math.floor(i / 4) * 140 + rnd(i, 42) * 26]);
const VCV = [1, 6, 8];
const GVV = VCV.map(c => CELLV[c]);
const WBV = CELLV.map((p, c) => [p[0], p[1], VCV.indexOf(c + 1)]).filter((_, c) => !VCV.includes(c));
// ティッシュの小さなカード（右上）
function tissueChip(t, k, labels, st = 0.2) {
  const o0 = prog(t, st, 0.4);
  let o = g(card(250, 200, { fill: '#fff' }) + g(tissuePic(mucusCol(k), 0.72), { y: -8 }), { x: 870, y: 610, o: o0 });
  labels.forEach(([s, col, a, b]) => { o += pop(badge(s, { fill: col, size: 34 }), t, a, 870, 728, { end: b }); });
  return o;
}
const qMark = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['透明', '黄色く', '白血球', '白や黄色', '緑っぽく', '緑色', '「こうそ」'],
  capMax: 12,
  override: {
    // 1. はなみずは、はじめは透明。何日かすると黄色に
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3), m1 = cue(1) + (cueE(1) - cue(1)) * 0.5;
      let out = `<rect width="${W}" height="1920" fill="${MC.room}"/><rect y="1180" width="${W}" height="740" fill="${MC.floor}"/><rect y="1172" width="${W}" height="12" fill="#d9b98a"/>`;
      out += `<rect x="760" y="420" width="250" height="170" rx="14" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="885" y1="420" x2="885" y2="590" stroke="#fff" stroke-width="10"/>` + cloud(820, 480, 0.22) + cloud(950, 548, 0.2);
      const yk = eio(prog(t, m1 + 0.2, 1.4));
      out += pop(g(sickFace(t, { col: mucusCol(yk), drip: prog(t, c0 + 0.5, 1.2) }), { s: 0.95 }), t, 0.2, 380, 610);
      out += pop(badge('はなみず', { fill: C.blueUi, size: 44 }), t, c0 + 1.3, 380, 820, { end: c1 + 0.2 });
      // ティッシュ：はじめ → なんにちか すると
      out += pop(badge('はじめ', { fill: C.ochre, size: 38 }), t, c1 + 0.3, 270, 900) + pop(tissuePic(MC.clear, 1.1), t, c1 + 0.2, 270, 1040) + pop(badge('とうめい', { fill: C.blueUi, size: 42 }), t, c1 + 0.9, 270, 1190);
      out += g(arrow2(410, 1040, 500, 1040, C.ochre, 16), { o: prog(t, m1 - 0.3, 0.3) });
      out += pop(badge('なんにちか すると', { fill: C.ochre, size: 38 }), t, m1 + 0.1, 660, 900) + pop(tissuePic(MC.yellow, 1.1), t, m1, 660, 1040) + pop(badge('きいろ', { fill: MC.yellowDk, size: 42 }), t, m1 + 0.7, 660, 1190);
      const KY = 1170, ks = 0.62, ht = KY - KID_HEAD.B[0] * ks;
      out += kidShow('B', t, 950, KY, { s: ks, start: 0.4, n: 0, bubble: false, look: [-6, -2] });
      out += talkBubble('B', 840, 740, 945, ht - 6, 42);
      // どうして？
      const qO = win(t, c3 + 0.4, cueE(3) + 0.6, 0.3);
      out += `<circle cx="660" cy="1040" r="${112 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14" opacity="${qO}"/>`;
      out += g(qMark(), { x: 640, y: 560, o: win(t, c3 + 0.8, 1e9, 0.3) });
      return out;
    },
    // 2. 2〜3日め：白血球が集まって、ウイルスを食べる。まざると白や黄色に
    gather(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${MC.room}"/>`;
      const k = eio(prog(t, c3 + 0.3, 2.4));
      let inn = '';
      const eat = i => c2 + 0.5 + i * 0.7;
      GVV.forEach(([vx, vy], i) => { inn += virus(vx, vy + Math.sin(t * 2 + i) * 8, 28, { col: VCOL[(i + 2) % VCOL.length], rot: t * 40 + i * 50, s: 1 - prog(t, eat(i) + 0.75, 0.35) }); });
      WBV.forEach(([wx, wy, v], i) => {
        const st = i < 3 ? c0 + 1.2 + i * 0.45 : c1 + 0.2 + (i - 3) * 0.3, a = eo(prog(t, st, 0.9));
        if (a <= 0) return;
        let x = wx, y = lerp(VWY + 40, wy, a) + Math.sin(t * 1.7 + i) * 6, mu = 0;
        if (v >= 0) { const m = eio(prog(t, eat(v), 0.9)) - eio(prog(t, eat(v) + 2.1, 0.9)); x = lerp(wx, GVV[v][0], m); y = lerp(y, GVV[v][1], m); mu = win(t, eat(v) + 0.7, eat(v) + 2.0, 0.2); }
        inn += wbc2(x, y, 42, t, { i, munch: mu, o: Math.min(1, a * 3) });
      });
      out += nosePanelV(t, { k, inner: inn });
      out += pop(badge('2〜3にちめ', { fill: C.ochre, size: 40 }), t, 0.3, 200, 560);
      out += pop(badge('からだの まもりが たたかいはじめる', { fill: C.accent, size: 40 }), t, c0 + 0.8, 540, 440, { end: c1 });
      out += pop(badge('はっけっきゅうが あつまる', { fill: '#7d5fc0', size: 44 }), t, c1 + 0.5, 540, 440, { end: c2 });
      out += pop(badge('ウイルスや さいきんを たべて こわす', { fill: '#7d5fc0', size: 40 }), t, c2 + 0.5, 540, 440, { end: c3 });
      out += pop(badge('はっけっきゅうが たくさん まざる', { fill: MC.yellowDk, size: 40 }), t, c3 + 0.5, 540, 440);
      out += tissueChip(t, k, [['とうめい', C.blueUi, 0.3, c3 + 1.2], ['しろ・きいろ', MC.yellowDk, c3 + 1.5, 1e9]], c3 + 0.1);
      out += kidShow('S', t, 130, 1260, { s: 0.42, start: c3 - 0.2, n: 0, side: 'right', size: 40, look: [6, -4] });
      return out;
    },
    // 3. 治りかけ：白血球の中の緑色の「こうそ」で、緑っぽく
    green(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${MC.room}"/>`;
      const k = 1 + eio(prog(t, c0 + 0.4, 2.4));
      let inn = '';
      WBV.forEach(([wx, wy], i) => { inn += wbc2(wx + Math.sin(t * 0.9 + i) * 10, wy + Math.sin(t * 1.7 + i) * 6, 42, t, { i }); });
      out += nosePanelV(t, { k, inner: inn });
      out += pop(badge('なおりかけ', { fill: C.ochre, size: 40 }), t, 0.3, 180, 560);
      out += tissueChip(t, k, [['しろ・きいろ', MC.yellowDk, 0.2, c0 + 1.8], ['みどりっぽい', MC.greenDk, c0 + 2.1, c1 + 0.2]], 0.1);
      // 白血球を大きくして見る
      const LX = 540, LY = 850, lk = prog(t, c1 - 0.1, 0.6);
      if (lk > 0) {
        out += `<rect x="${VP.x}" y="${VP.y}" width="${VP.w}" height="${VP.h}" rx="36" fill="${MC.room}" opacity="${0.6 * clamp(lk * 2)}"/>`;
        const R = 250;
        let b = `<circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/><clipPath id="lvc"><circle r="${R - 8}"/></clipPath><g clip-path="url(#lvc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="${mucusCol(k)}" opacity="0.55"/>`;
        b += `<ellipse rx="${214 + Math.sin(t * 2.4) * 5}" ry="${208 - Math.sin(t * 2.4) * 5}" fill="#f5effc" stroke="#b49ddc" stroke-width="10"/>`;
        b += [[-80, 40], [0, 86], [80, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="50" fill="#a184d6"/>`).join('');
        b += `<ellipse cx="-48" cy="-62" rx="16" ry="24" fill="${C.ink}"/><ellipse cx="48" cy="-62" rx="16" ry="24" fill="${C.ink}"/><circle cx="-42" cy="-70" r="6" fill="#fff"/><circle cx="54" cy="-70" r="6" fill="#fff"/>`;
        b += `<path d="M -28 -24 Q 0 -4 28 -24" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>`;
        const gr = prog(t, c1 + 1.0, 0.6);
        GR.forEach(([x, y], i) => { b += `<circle cx="${F1(x * 1.12 + Math.sin(t * 2.3 + i) * 4)}" cy="${F1(y * 1.12 + Math.cos(t * 2.0 + i * 1.3) * 4)}" r="${13 * clamp(gr * 2 - (i % 5) * 0.15)}" fill="${MC.gran}" stroke="#2f7a2a" stroke-width="3"/>`; });
        b += `</g>`;
        out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
        out += pop(badge('はっけっきゅうを おおきく みると', { fill: C.blueUi, size: 38 }), t, c1 + 0.2, 540, 440, { end: c2 });
        out += tag(LX + 150, LY - 120, 820, 570, 'みどりいろの こうそ', win(t, c1 + 1.6, 1e9, 0.3), { col: MC.greenDk, size: 38 });
        out += pop(badge('この みどりいろで はなみずも みどりっぽく', { fill: MC.greenDk, size: 36 }), t, c2 + 0.3, 540, 440);
      }
      out += kidShow('B', t, 950, 1260, { s: 0.42, start: c2 + 0.6, n: 0, side: 'left', size: 40, look: [-6, -4] });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${MC.room}"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += g(big('からだを まもる はっけっきゅうが', 60, C.ink), { x: 540, y: 610, o: prog(t, 0.3, 0.3) });
    out += g(big('たくさん あつまった！', 92, MC.yellowDk), { x: 540, y: 740, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(tissuePic(MC.yellow, 1.0), { x: -150 }) + wbc2(150, 0, 70, t, { i: 2 }), t, 0.9, 540, 930);
    out += pop(badge('はなを かんだ ティッシュは すぐ すてて、てを あらおうね', { fill: C.red, size: 30 }), t, 1.1, 540, 1110);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1220);
    return out;
  },
};
})();
