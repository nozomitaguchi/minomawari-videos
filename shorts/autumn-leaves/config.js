// 紅葉 ショート：縦の画面（1080×1920）用に描いた場面。道具（木・葉っぱ・葉の中の丸）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const PAPERV = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const GY = 1170;
const parkV = () => `<rect width="${W}" height="1920" fill="${AU.sky}"/>` + cloud(170, 470, 0.6, '#fff', 0.8) + cloud(930, 560, 0.5, '#fff', 0.7) +
  `<path d="M 0 ${GY - 70} Q 540 ${GY - 170} ${W} ${GY - 80} L ${W} ${GY} L 0 ${GY} Z" fill="${AU.hill}"/>` +
  `<rect x="0" y="${GY - 6}" width="${W}" height="${1920 - GY}" fill="${AU.ground}"/><rect x="0" y="${GY - 6}" width="${W}" height="10" fill="${AU.groundDk}"/>`;
// 葉っぱと、その中を大きくした丸を つなぐ点線
const zoomLines = (lx, ly, cx, cy, R, o = 1) => `<g opacity="${o}"><circle cx="${lx}" cy="${ly}" r="40" fill="none" stroke="${C.blueUi}" stroke-width="7"/>` +
  `<line x1="${lx + 28}" y1="${ly - 28}" x2="${cx - R * 0.7}" y2="${cy - R * 0.72}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="14 10"/>` +
  `<line x1="${lx + 28}" y1="${ly + 28}" x2="${cx - R * 0.97}" y2="${cy + R * 0.2}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="14 10"/></g>`;
const dotChip = (x, y, col, str, o) => o <= 0.01 ? '' : g(`<rect x="-150" y="-38" width="300" height="76" rx="38" fill="#fff" filter="url(#shadow)"/><circle cx="-100" cy="0" r="24" fill="${col}"/>` + text(26, 14, str, { size: 40, w: 900, fill: C.ink }), { x, y, o });

window.SHORT = {
  words: ['モミジ', 'イチョウ', '赤', '黄色', '緑', 'かくれていた', '新しく作る'],
  capMax: 11,
  override: {
    // 1. 秋の公園。モミジは赤、イチョウは黄色。ふだんは どちらも緑なのに、どうして？
    hook(t) {
      const c2 = cue(2), c3 = cue(3);
      const k = 1 - eio(prog(t, c2 + 0.2, 1.0)) + eio(prog(t, c3 + 0.2, 1.0));
      let out = parkV();
      out += mapleTreeA(290, GY, 0.95, t, k) + ginkgoTreeA(800, GY, 0.95, t, k);
      for (let i = 0; i < 6; i++) {
        const kk = ((t * 0.16 + i * 0.37) % 1);
        out += i % 2 ? fallLeafA('g', kk, 700 + i * 30, 620, 760 + i * 40, GY + 20, i, mix(AU.green, AU.yellow, k), 0.4, k) : fallLeafA('m', kk, 180 + i * 30, 640, 250 + i * 30, GY + 20, i, mix(AU.green, AU.red, k), 0.36, k);
      }
      out += pop(badge('モミジ', { fill: AU.redDk, size: 44, pad: 36 }), t, 0.9, 290, GY + 50);
      out += pop(badge('イチョウ', { fill: '#c98a10', size: 44, pad: 36 }), t, 1.6, 800, GY + 50);
      out += pop(badge('ふだんは どちらも みどり', { fill: AU.greenDk, size: 46, pad: 40 }), t, c2 + 0.6, 540, 450, { end: c3 + 0.1 });
      out += pop(badge('あき に なると…？', { fill: C.accent, size: 50, pad: 44 }), t, c3 + 0.6, 540, 450);
      out += kidShow('S', t, 545, 1255, { s: 0.42, start: cue(1) - 0.9, n: 0, look: [0, -8] });
      return out;
    },
    // 2. 葉っぱの中には 緑と黄色の色。緑がへると、かくれていた黄色が見えてくる
    yellow(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const gA = 1 - eio(prog(t, c2 + 0.6, c3 - c2 + 0.4));
      const LX = 210, LY = 640, CX = 610, CY = 860, R = 290;
      let out = PAPERV + `<rect x="0" y="400" width="${W}" height="870" fill="#f6efdc"/>`;
      out += ginkgoLeaf(LX, LY + 120, 1.7, -8 + Math.sin(t * 1.2) * 3, leafCol(gA));
      out += zoomLines(LX - 4, LY - 40, CX, CY, R, prog(t, c0 + 0.2, 0.4));
      out += cellView(CX, CY, R, t, { gA, gIn: prog(t, c0 + 0.5, 2.0), yIn: prog(t, c0 + 2.6, 1.4), gPulse: win(t, c1 + 0.3, c2), yPulse: prog(t, c3 + 0.4, 0.5) });
      out += dotChip(260, 1220, AU.green, 'みどり', prog(t, c0 + 1.0, 0.4) * (1 - prog(t, c3, 0.5)));
      out += dotChip(820, 1220, AU.yellow, 'きいろ', prog(t, c0 + 3.0, 0.4));
      out += pop(badge('みどりが おおい', { fill: AU.greenDk, size: 46, pad: 40 }), t, c1 + 0.5, 700, 470, { end: c2 + 0.1 });
      out += pop(badge('あき：みどりが へる', { fill: C.accent, size: 46, pad: 40 }), t, c2 + 0.5, 700, 470, { end: c3 + 0.1 });
      out += pop(badge('かくれていた きいろ！', { fill: '#c98a10', size: 48, pad: 40 }), t, c3 + 1.2, 640, 470);
      out += kidShow('B', t, 160, 1255, { s: 0.48, start: cue(4) - 0.9, n: 0, look: [8, -6] });
      return out;
    },
    // 3. モミジの赤は、秋に新しく作る色。黄色は かくれていた色
    red(t) {
      const c1 = cue(1), c2 = cue(2);
      const LX = 210, LY = 640, CX = 610, CY = 860, R = 290;
      let out = PAPERV + `<rect x="0" y="400" width="${W}" height="870" fill="#f6efdc"/>`;
      const aO = 1 - prog(t, c2 - 0.3, 0.5);
      if (aO > 0) {
        const gA = 1 - eio(prog(t, c1 + 0.8, 3.0)), rA = eio(prog(t, c1 + 1.6, 3.0));
        let a = mapleLeaf(LX, LY + 130, 1.25, 6 + Math.sin(t * 1.2) * 3, leafCol(gA, rA));
        a += zoomLines(LX - 4, LY - 30, CX, CY, R, 1);
        a += cellView(CX, CY, R, t, { gA, rA });
        a += dotChip(260, 1220, AU.red, 'あか', prog(t, c1 + 2.0, 0.4));
        a += pop(badge('モミジの あかは？', { fill: AU.redDk, size: 48, pad: 40 }), t, 0.5, 700, 470, { end: c1 + 0.1 });
        a += pop(badge('あかい いろを あたらしく つくる', { fill: AU.redDk, size: 42, pad: 36 }), t, c1 + 2.2, 600, 470);
        out += g(a, { o: aO });
      }
      const bO = prog(t, c2 - 0.1, 0.5);
      if (bO > 0) {
        let b = '';
        const cardAt = (x, st, leaf, col, l1, l2) => pop(g(card(450, 640) + leaf + text(0, 180, l1, { size: 50, w: 900, fill: col }) + text(0, 250, l2, { size: 50, w: 900, fill: col })), t, st, x, 840);
        b += cardAt(285, c2 + 0.2, ginkgoLeaf(0, 60, 1.9, -6, AU.yellow), '#c98a10', 'かくれて', 'いた いろ');
        b += cardAt(795, c2 + 2.4, mapleLeaf(0, 80, 1.4, 6, AU.red), AU.redDk, 'あたらしく', 'つくる いろ');
        b += pop(badge('きいろ', { fill: '#c98a10', size: 48, pad: 40 }), t, c2 + 0.5, 285, 480);
        b += pop(badge('あか', { fill: AU.redDk, size: 48, pad: 40 }), t, c2 + 2.7, 795, 480);
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
      let out = parkV() + mapleTreeA(290, GY, 0.95, t, 1) + ginkgoTreeA(800, GY, 0.95, t, 1) + `<rect width="${W}" height="1920" fill="#000" opacity="0.35"/>`;
      out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
      out += g(big('きいろは かくれていた いろ', 64, '#ffd21f'), { x: 540, y: 700, o: prog(t, 0.3, 0.3) });
      out += g(big('あかは あたらしく つくる いろ', 64, '#ff8a7a'), { x: 540, y: 850, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
      out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
      return out;
  },
};
})();
