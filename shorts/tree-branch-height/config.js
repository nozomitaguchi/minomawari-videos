// き の えだ の たかさ ショート：縦の画面（1080×1920）用に描いた場面。道具（木・くぎ・幹の輪切り・光る先っぽ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cf = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const parkV = gy => `<rect width="${W}" height="1920" fill="${TR.sky}"/>` + cloud(190, 640, 0.8) + cloud(900, 560, 0.65) +
  `<rect y="${gy - 14}" width="${W}" height="${1934 - gy}" fill="${TR.grass}"/><rect y="${gy - 14}" width="${W}" height="10" fill="${TR.grassD}"/>`;
// 白い名札（線つき）
const lab = (px, py, lx, ly, str, o, { col = C.ink, size = 36 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 48;
  return g(`<line x1="${lx}" y1="${ly}" x2="${px}" y2="${py}" stroke="${col}" stroke-width="5"/><circle cx="${px}" cy="${py}" r="8" fill="${col}"/>` +
    `<rect x="${lx - w / 2}" y="${ly - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(lx, ly + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const qm = (x, y, sz, r, o) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke"` }), { x, y, r, o });

window.SHORT = {
  words: ['ぐんぐん高く', '低い枝', '先っぽ', '細胞', '小枝', '釘', '上には上がりません', '押し上げて', '付け根', '同じまま', '形成層', '樹皮', '別の場所'],
  capMax: 11,
  override: {
    // 1. 公園の木は 年ごとに 高くなる → 低い枝も いっしょに 高くなる？
    hook(t) {
      const GY = 1190, X = 400, SC = 0.85;
      let out = parkV(GY);
      const k = eio(prog(t, cue(0) + 0.6, 3.2));
      out += g(treeFig(0, 0, k), { x: X, y: GY, s: SC });
      const by = GY - BH * SC;
      // 枝の付け根の しるし（高さは かわらない）
      const mO = prog(t, cue(0) + 0.4, 0.4);
      if (mO > 0) out += g(dash(X, by, 1040, by) + dot(X, by), { o: mO });
      out += lab(X - 10, by + 8, 200, 1070, 'えだの つけね', prog(t, cue(0) + 0.8, 0.3), { col: C.red, size: 34 });
      // てっぺんは 高くなる
      const aO = prog(t, cue(0) + 2.2, 0.4);
      if (aO > 0) out += g(arrowV(110, 930, 260, true, C.blueUi), { o: aO });
      out += pop(badge('てっぺんは たかく', { fill: C.blueUi, size: 36 }), t, cue(0) + 2.6, 200, 560);
      out += kidShow('S', t, 850, GY, { s: 0.55, start: cue(0) + 1.0, n: 0, side: 'left' });
      out += head('きは ぐんぐん たかく なる', t, cue(0) + 0.3, cue(2) - 0.1, TR.leafD);
      out += head('ひくい えだも たかく なる？', t, cue(2) + 0.2, 1e9, C.redUi);
      [[700, 640, 130, 10], [990, 780, 100, -12]].forEach(([x, y, sz, r], i) => { out += qm(x, y + Math.sin(t * 3 + i) * 6, sz, r, prog(t, cue(2) + 0.6 + i * 0.4, 0.3)); });
      return out;
    },
    // 2. 長くのびるのは 枝や根の先っぽ → 先っぽで 新しい細胞、新しい小枝
    tip(t) {
      const GY = 930, X = 540, SC = 0.55;
      let out = `<rect width="${W}" height="1920" fill="${TR.sky}"/>` + cloud(170, 620, 0.6) + cloud(920, 700, 0.55) +
        `<rect y="${GY - 14}" width="${W}" height="${1934 - GY}" fill="${TR.soil}"/><rect y="${GY - 14}" width="${W}" height="26" fill="${TR.grassD}"/>`;
      const B = prog(t, cue(1) - 0.3, 0.5);
      if (B < 1) {
        const k = lerp(0.1, 0.9, prog(t, cue(0) + 0.6, cueE(0) - cue(0) + 0.6)), q = tgeo(k), rk = (0.55 + 0.45 * k) * 0.9;
        let a = '';
        const roots = [[-200, 150], [30, 215], [215, 135]];
        roots.forEach(([dx, dy]) => { a += `<path d="M ${X} ${GY - 6} Q ${X + dx * rk * 0.3} ${GY + dy * rk * 0.75} ${X + dx * rk} ${GY + dy * rk}" fill="none" stroke="${TR.barkD}" stroke-width="13" stroke-linecap="round"/>`; });
        a += g(treeFig(0, 0, k), { x: X, y: GY, s: SC });
        const gO = prog(t, cue(0) + 1.0, 0.5);
        if (gO > 0) {
          const ly = GY - (q.cyo - 0.2 * q.R) * SC - 0.75 * q.R * SC;
          let gl = glow(X, GY - q.H * SC, t) + glow(X - 1.2 * q.R * SC, ly, t + 1) + glow(X + 1.2 * q.R * SC, ly, t + 2) + glow(X + (q.bl + 44) * SC, GY - (BH + q.bl * 0.42 + 40) * SC, t + 3);
          roots.forEach(([dx, dy], i) => { gl += glow(X + dx * rk, GY + dy * rk, t + i, 11); });
          a += g(gl, { o: gO });
        }
        a += pop(badge('えだの さきっぽ', { fill: C.accent, size: 40 }), t, cue(0) + 1.4, 820, 560);
        a += pop(badge('ねの さきっぽ', { fill: C.ochre, size: 40 }), t, cue(0) + 2.4, 540, 1200);
        out += g(a, { o: 1 - B });
        out += head('えだや ねの さきっぽで のびる', t, cue(0) + 0.3, cue(1) - 0.3, C.redUi);
      }
      if (B > 0) {
        // 先っぽを 大きくして見る（本編の拡大の円を 1.4 倍）
        const n = lerp(3, 7, prog(t, cue(1) + 0.4, cueE(1) - cue(1) - 0.6)), base = 205, IR = 235;
        let c = `<circle cx="0" cy="0" r="${IR}" fill="#eef6e4"/>`;
        for (let i = 0; i < Math.ceil(n); i++) {
          const o = clamp(n - i), nw = i >= n - 2;
          for (let j = -1; j <= 1; j++) c += `<rect x="${j * 60 - 27}" y="${base - (i + 1) * 46 + 3}" width="54" height="40" rx="11" fill="${nw ? '#ffe27a' : '#c5e6a6'}" stroke="${nw ? '#d9a520' : TR.leafD}" stroke-width="4" opacity="${o}"/>`;
        }
        const yT = base - n * 46;
        c += `<path d="M -92 ${yT} Q -92 ${yT - 86} 0 ${yT - 96} Q 92 ${yT - 86} 92 ${yT} Z" fill="${TR.leafL}" stroke="${TR.leafD}" stroke-width="5"/>`;
        c += glow(0, yT - 44, t, 15);
        const z = `<clipPath id="tipv"><circle cx="0" cy="0" r="${IR}"/></clipPath><g clip-path="url(#tipv)">${c}</g><circle cx="0" cy="0" r="${IR}" fill="none" stroke="${C.ochre}" stroke-width="8"/>`;
        out += g(z, { x: 540, y: 830, s: lerp(1.1, 1.4, eo(B)), o: B });
        out += pop(badge('あたらしい さいぼう', { fill: C.ochre, size: 42 }), t, cue(1) + 1.4, 540, 1215);
        out += head('さきっぽに あたらしい こえだ', t, cue(1) + 0.2, 1e9, C.accent);
      }
      return out;
    },
    // 3. 木がのびても 釘は上がらない → 下から押し上げてのびるのではない → 枝の付け根も 同じ高さ
    nail(t) {
      const GY = 1190, X = 540, SC = 0.9, NH = 130;
      let out = parkV(GY);
      const k = lerp(0.1, 1, eio(prog(t, cue(0) + 0.6, 3.0)));
      const ny = GY - NH * SC, sx0 = X - trunkHalf(0.1, NH) * SC;
      // 釘（幹のうしろ）
      const nO = prog(t, cue(0) + 0.2, 0.2);
      if (nO > 0) out += g(`<rect x="${sx0 - 46}" y="${ny - 6}" width="72" height="12" rx="4" fill="#8c9096"/><rect x="${sx0 - 58}" y="${ny - 22}" width="13" height="44" rx="5" fill="#6d7178"/>`, { o: nO });
      out += g(treeFig(0, 0, k), { x: X, y: GY, s: SC });
      const lO = prog(t, cue(0) + 0.5, 0.4);
      if (lO > 0) out += g(dash(30, ny, sx0 - 66, ny) + g(badge('くぎの たかさ', { fill: C.redUi, size: 34 }), { x: 190, y: ny - 52 }), { o: lO });
      // 下から 押し上げるのでは ない
      const pO = win(t, cue(1) + 0.6, cue(2) - 0.2, 0.3);
      if (pO > 0) out += g(arrowV(X - 140, GY - 20, 160, true, C.muted) + arrowV(X + 140, GY - 20, 160, true, C.muted) + g(cross(X - 140, GY - 100, 0.5) + cross(X + 140, GY - 100, 0.5), { o: prog(t, cf(1, 0.55), 0.3) }), { o: pO });
      // 枝の付け根も 同じ高さ
      const by = GY - BH * SC, bO = prog(t, cue(2) + 0.6, 0.4);
      if (bO > 0) out += g(dash(X, by, 1050, by) + dot(X, by) + g(badge('えだの つけねも おなじ', { fill: C.redUi, size: 32 }), { x: 790, y: by + 56 }), { o: bO });
      // 注意
      out += pop(`<rect x="-330" y="-30" width="660" height="60" rx="30" fill="#fff"/><path d="M -296 -20 L -270 22 L -322 22 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>` + text(-296, 10, '!', { size: 28, w: 900 }) + text(-250, 2, 'ほんものの きには くぎを うたないでね', { size: 30, w: 900, anchor: 'start', fill: C.red }), t, cue(0) + 0.8, 540, 1246);
      out += head('きが のびても くぎは あがらない', t, cue(0) + 0.3, cue(1) - 0.1, C.redUi, 42);
      out += head('したから おしあげて のびない', t, cue(1) + 0.2, cue(2) - 0.1, C.ink);
      out += head('えだの つけねも おなじ たかさ', t, cue(2) + 0.2, 1e9, C.accent);
      return out;
    },
    // 4. 樹皮のすぐ下に 形成層 → 上にのびるのは先っぽ、横に太るのは樹皮の下
    cambium(t) {
      let out = `<rect width="${W}" height="1920" fill="${TR.panel}"/>`;
      const B = prog(t, cue(1) - 0.2, 0.5);
      if (B < 1) {
        const CX = 540, CY = 810, R = 240, hi = prog(t, cue(0) + 1.6, 0.4);
        let a = g(discFig(0, 0, R, { rings: [58, 98, 136, 170, 204], hi, t }), { x: CX, y: CY, o: prog(t, 0.2, 0.4) });
        const pt = (ang, rr) => [CX + Math.cos(ang * Math.PI / 180) * rr, CY + Math.sin(ang * Math.PI / 180) * rr];
        const [p1x, p1y] = pt(225, R - 7), [p2x, p2y] = pt(140, R - 27);
        a += lab(p1x, p1y, 300, 545, 'じゅひ（きの かわ）', prog(t, cue(0) + 0.6, 0.3), { col: TR.barkD, size: 38 });
        a += lab(p2x, p2y, 330, 1120, 'けいせいそう', prog(t, cue(0) + 1.8, 0.3), { col: '#4f8a1c', size: 44 });
        a += pop(badge('みきの わぎり', { fill: C.ink, size: 34 }), t, cue(0) + 0.4, 840, 1150);
        out += g(a, { o: 1 - B });
        out += head('かわの すぐ したに けいせいそう', t, cue(0) + 0.3, cue(1) - 0.2, '#4f8a1c', 42);
      }
      if (B > 0) {
        const TX = 540, TG = 1170, SC = 0.75, q = tgeo(0.8), top = TG - q.H * SC;
        let r = `<ellipse cx="${TX}" cy="${TG + 6}" rx="300" ry="26" fill="${TR.grass}"/>` + g(treeFig(0, 0, 0.8), { x: TX, y: TG, s: SC });
        r += g(glow(TX, top, t) + arrowV(TX, top - 16, 60, true, C.redUi), { o: prog(t, cue(1) + 0.5, 0.4) });
        r += pop(badge('うえに のびる ＝ さきっぽ', { fill: C.redUi, size: 36 }), t, cue(1) + 0.7, TX, 545);
        const ho = prog(t, cf(1, 0.38), 0.4);
        r += g(arrowH(TX - 28, TG - 70, 70, false, C.blueUi) + arrowH(TX + 28, TG - 70, 70, true, C.blueUi), { o: ho });
        r += pop(badge('よこに ふとる ＝ かわの した', { fill: C.blueUi, size: 36 }), t, cf(1, 0.4), TX, 1232);
        out += g(r, { o: B });
        out += head('のびる ばしょと ふとる ばしょは べつ', t, cue(1) + 0.2, 1e9, C.accent, 40);
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('えだの たかさは', 88, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ほとんど かわらない！', 88, C.redUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(treeFig(0, 0, 0.6), { s: 0.5 }) + dot(0, -BH * 0.5, 12), t, 0.9, 540, 1240);
    return out;
  },
};
})();
