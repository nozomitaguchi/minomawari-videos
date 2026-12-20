// 冬の木 ショート：縦の画面（1080×1920）用に描いた場面。道具（イチョウ・ツバキ・落ち葉・根・しずく・こおりのしるし）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
function parkV(gy) {
  let o = `<rect width="${W}" height="1920" fill="${TR.sky}"/>`;
  o += `<circle cx="960" cy="610" r="50" fill="#fff8d8" opacity="0.9"/>` + cloud(260, 480, 0.6, '#fff', 0.8);
  o += `<path d="M 0 ${gy - 50} Q 300 ${gy - 120} 560 ${gy - 60} T 1080 ${gy - 70} L 1080 ${gy} L 0 ${gy} Z" fill="#cfe0d2"/>`;
  o += `<rect x="0" y="${gy - 6}" width="${W}" height="${1920 - gy + 6}" fill="${TR.ground}"/><rect x="0" y="${gy - 6}" width="${W}" height="10" fill="${TR.groundDk}"/>`;
  return o;
}

window.SHORT = {
  words: ['イチョウ', '枝だけ', 'ツバキ', '緑の葉っぱ', '根', '水', '穴', 'こおって', '吸えなく', '出ていって', '葉っぱを落として'],
  capMax: 11,
  override: {
    // 1. 冬のイチョウは枝だけ、となりのツバキは緑のまま。どうして？
    hook(t) {
      const GY = 1060, c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let out = parkV(GY);
      out += leafPile(290, GY + 6, 0.62, 12);
      out += ginkgoTree(290, GY, 0.72, t, { leaf: 0 });
      for (let i = 0; i < 3; i++) { const k = ((t * 0.16 + i * 0.37) % 1); out += fallLeaf('g', k, 220 + i * 70, 730 + i * 20, 200 + i * 90, GY, i, i % 2 ? '#ffd957' : TR.gk, 0.34); }
      out += roundTree(810, GY, 0.68, t, { flowers: 1, shine: prog(t, c2 + 1.2, 0.6) });
      [[750, 800], [880, 760], [820, 900]].forEach(([x, y], i) => { out += sparkle(x, y, 0.7 + 0.2 * Math.sin(t * 5 + i * 2), win(t, c2 + 1.4 + i * 0.3, c2 + 4.4, 0.3)); });
      out += pop(badge('イチョウ', { fill: TR.gkDk, size: 42 }), t, c0 + 1.6, 290, 470);
      out += pop(badge('えだだけ', { fill: C.muted, size: 36 }), t, c0 + 2.8, 290, 560, { end: c3 });
      out += pop(badge('ツバキ', { fill: TR.ev, size: 42 }), t, c2 + 1.0, 810, 470);
      out += pop(badge('みどりの まま', { fill: TR.evDk, size: 34 }), t, c2 + 2.4, 810, 560, { end: c2 + 4.9 });
      out += pop(badge('あかい はなも', { fill: TR.flower, size: 34 }), t, c2 + 5.0, 810, 560, { end: c3 });
      out += kidShow('B', t, 560, 1250, { s: 0.48, start: 0.3, n: 0, side: 'right', look: [-6, -6] });
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c3 + 0.6, 560, 620);
      return out;
    },
    // 2. 根から吸った水は葉の穴から出ていく。冬は土がこおって吸えない。それでも出ていく → 葉を落として冬をこす
    winter(t) {
      const GY = 960, TX = 540, TS = 0.8;
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), c4 = cue(4);
      const fz = eio(prog(t, c1 + 1.0, 2.2));
      const fall = eio(prog(t, c3 + 1.2, 3.2));
      let out = `<rect width="${W}" height="1920" fill="${mix('#e9f3f8', '#dbe8f1', fz)}"/>`;
      out += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${mix(TR.soil, '#c4d9e8', fz)}"/><rect x="0" y="${GY}" width="${W}" height="12" fill="${mix(TR.soilDk, '#9fbdd2', fz)}"/>`;
      for (let i = 0; i < 8; i++) out += iceMark(70 + i * 135 + (i % 2) * 30, 1010 + (i * 67) % 160, 0.6 + (i % 3) * 0.15, i * 20, fz * 0.9);
      ROOTS.forEach((p, ri) => {
        out += `<path d="M ${p.map(([x, y]) => `${TX + x} ${GY + y}`).join(' L ')}" fill="none" stroke="${TR.trunkDk}" stroke-width="${18 - ri * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
        const [ex, ey] = p[3];
        for (let j = 0; j < 3; j++) {
          const ph = (t * 0.4 + j / 3 + ri * 0.2) % 1, seg = Math.min(2, Math.floor((1 - ph) * 3)), f = (1 - ph) * 3 - seg;
          const [ax, ay] = p[seg], [bx, by] = p[seg + 1];
          out += drop(TX + lerp(ax, bx, f), GY + lerp(ay, by, f), 0.8, (1 - fz) * 0.95);
        }
        out += g(cross(0, 0, 0.42, C.red), { x: TX + ex, y: GY + ey, o: prog(t, c1 + 3.2 + ri * 0.25, 0.3), s: lerp(1.5, 1, eo(prog(t, c1 + 3.2 + ri * 0.25, 0.3))) });
      });
      out += ginkgoTree(TX, GY + 6, TS, t, { leaf: 1 - fall, buds: prog(t, c3 + 4.0, 0.6) });
      for (let i = 0; i < 16; i++) {
        const [cx, cy, r] = GK_CAN[i % 6], k = prog(t, c3 + 1.2 + rnd(i, 7) * 1.8, 1.6);
        out += fallLeaf('g', k, TX + (cx + (rnd(i, 8) - 0.5) * r) * TS, GY + cy * TS, TX + (rnd(i, 9) - 0.5) * 520, GY + 2 + rnd(i, 10) * 10, i, i % 2 ? '#ffd957' : TR.gk, 0.4);
      }
      // 葉から出ていく水（c0 から。葉を落とすと止まる）
      const wO = prog(t, c0 + 0.8, 0.5) * (1 - fall);
      for (let i = 0; i < 9; i++) {
        const ph = (t * 0.4 + i * 0.37) % 1, [cx, cy, r] = GK_CAN[i % 6];
        out += drop(TX + (cx + (rnd(i, 5) - 0.5) * r * 1.4) * TS + ph * 30, GY + (cy - r * 0.6) * TS - ph * 110, 0.9, wO * (1 - ph) * Math.min(1, ph * 5));
      }
      out += pop(badge('ねから すった みず', { fill: TR.water, size: 38 }), t, c0 + 0.6, 540, 1258, { end: c1 + 0.2 });
      out += pop(badge('はっぱの あなから でていく', { fill: TR.water, size: 40 }), t, c0 + 2.2, 540, 440, { end: c1 + 0.2 });
      out += pop(badge('つちが こおる', { fill: TR.coldDk, size: 40 }), t, c1 + 1.4, 540, 440, { end: c2 - 0.1 });
      out += pop(badge('ねが みずを すえない', { fill: C.red, size: 38 }), t, c1 + 3.4, 540, 1258, { end: c3 + 0.2 });
      out += pop(badge('それでも でていく', { fill: TR.water, size: 40 }), t, c2 + 0.6, 540, 440, { end: c3 - 0.1 });
      const gO = prog(t, c2 + 1.0, 0.5);
      if (gO > 0) {
        const lv = lerp(0.82, 0.28, eio(prog(t, c2 + 1.4, d2 + 0.6)));
        const low = prog(lv, 0.42, -0.05);
        let m = card(300, 330) + text(0, -118, 'きの なかの みず', { size: 32, w: 900, fill: TR.water });
        m += `<rect x="-56" y="-80" width="112" height="210" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="8"/><rect x="-46" y="${120 - 190 * lv}" width="92" height="${190 * lv}" rx="14" fill="${mix(TR.water, '#e8a04a', clamp(low))}"/>`;
        m += g(g(warnIcon, { s: 0.6 }), { x: 108, y: 100, o: prog(t, c3 - 0.6, 0.3) * (1 - prog(t, c3 + 4.6, 0.4)) });
        out += g(m, { x: 890, y: 700, o: gO * (1 - prog(t, c4 - 0.6, 0.4)), s: 0.72 * lerp(0.94, 1, eo(gO)) });
      }
      out += pop(badge('はっぱを おとして ふゆを こす', { fill: C.accent, size: 42 }), t, c3 + 3.2, 540, 440);
      out += kidShow('K', t, 960, GY + 4, { s: 0.48, start: c4 - 0.9, n: 0, enter: 'slideR', act: 'nod', bubble: false });
      out += talkBubble('K', 840, GY - 190, 940, GY - 90, 40);
      return out;
    },
  },
  outro(t) {
    let out = parkV(1060) + leafPile(540, 1066, 0.7, 14) + ginkgoTree(540, 1060, 0.72, t, { leaf: 0, buds: 1 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.24"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(text(0, 0, 'みずが でていかないように', { size: 58, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 620, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'はっぱを おとす！', { size: 86, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 750, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('おちている みや はっぱは くちに いれないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
