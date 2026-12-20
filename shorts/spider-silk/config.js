// クモの いと ショート：縦の画面（1080×1920）用に描いた場面。道具（クモ・えだ・おなかの なか・いとせん・タンパクしつの くさり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// おなかの なかの 絵（本編の 座標）を 画面へ：x' = x*0.7 + 58、y' = y*0.7 + 384
const GS = 0.7, GX = 58, GYo = 384, gx = x => x * GS + GX, gy = y => y * GS + GYo;
// ひっぱる 絵（本編の 座標）を 画面へ：x' = x*0.54、y' = y*0.54 + 530
const PS = 0.54, PY = 530, px = x => x * PS, py = y => y * PS + PY;

window.SHORT = {
  words: ['クモ', '糸', 'おなかの先', 'いとせん', '液体', 'タンパク質', '引っぱられ', 'そろって', 'かたい糸'],
  capMax: 11,
  override: {
    // 1. 枝からクモがぶらーん。糸は口ではなく、おなかの先から。どうしておしりから糸を出せる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = `<linearGradient id="gskyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf7"/><stop offset="1" stop-color="#f2f9e9"/></linearGradient><rect width="${W}" height="1920" fill="url(#gskyv)"/>` + cloud(240, 620, 0.6, '#fff', 0.8);
      for (let i = 0; i < 7; i++) out += `<circle cx="${i * 180 + rnd(i, 21) * 60}" cy="${1140 + rnd(i, 22) * 30}" r="${120 + rnd(i, 23) * 50}" fill="${i % 2 ? '#8fcf88' : '#7fc47c'}"/>`;
      out += `<path d="M 0 1160 Q 540 1120 ${W} 1160 L ${W} 1920 L 0 1920 Z" fill="#6fba68"/>`;
      out += branch(-40, 480, 1120, { w: 40, leaves: 6, seed: 3 });
      const SX = 600, drop = eio(prog(t, 0.2, 2.8)), sw = Math.sin(t * 1.1) * 7, sy = lerp(560, 700, drop) + Math.sin(t * 1.7) * 7, sxx = SX + sw;
      out += thread(SX, 476, sxx, sy + 4, 5, K.silkD);
      out += g(spider(t, { id: 'hkv' }), { x: sxx, y: sy, s: 1.4 });
      const b = win(t, cueF(1, 0.3), c3 - 0.2, 0.3), a2 = win(t, cueF(1, 0.55), c3 - 0.2, 0.3);
      out += g(`<circle cx="${f1(sxx)}" cy="${f1(sy + 6)}" r="${f1(36 + Math.sin(t * 6) * 4)}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o: a2 });
      out += tag(sxx, sy + 316, 820, 1120, 'くちでは ない', b, { col: C.redUi, size: 44 });
      out += tag(sxx + 20, sy + 6, 800, 560, 'おなかの さきから', a2, { col: C.accent, size: 44 });
      out += lab(300, 600, 'ぶらーん', win(t, c0 + 0.5, c1 - 0.2, 0.3), { size: 50, col: K.silkD });
      out += pop(bigQ(150), t, cueF(3, 0.3), 850, 620);
      out += lab(540, 1190, 'どうして おしりから？', prog(t, c3 + 0.3, 0.3), { size: 50, col: C.redUi });
      out += kidShow('B', t, 110, 1250, { s: 0.55, start: 0.3, n: 0, side: 'right', size: 36, look: [8, -8] });
      return out;
    },
    // 2. おなかの中の「いとせん」で糸のもとをつくる。糸のもとは、まだ糸ではなく液体。中身は水にとけたタンパク質
    gland(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const cut = eo(prog(t, c0 + 0.3, 0.9));
      out += g(sideSpider(t, cut) + glands(t, prog(t, c0 + 0.8, 0.6)), { x: GX, y: GYo, s: GS });
      out += lab(540, 460, 'クモの おなかの なか', win(t, c0 + 0.3, cueF(0, 0.38), 0.3), { size: 46 });
      out += tag(gx(800), gy(440), 560, 460, 'いとせん＝いとの もとを つくる', win(t, cueF(0, 0.4), c2 - 0.1, 0.3), { col: K.liqD, size: 40 });
      out += tag(gx(SPN[0] + 30), gy(SPN[1] + 30), 820, 1060, 'いといぼ', prog(t, cueF(0, 0.75), 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { col: K.nubD, size: 40 });
      out += lab(540, 1190, 'まだ いとでは ない', win(t, c1 + 0.5, c2 - 0.2, 0.3), { size: 46, col: C.redUi });
      out += burst(gx(800), gy(620), 'えきたい', t, cueF(1, 0.65), { col: K.liqD, size: 52, end: c2 + 0.2 });
      const LX = 420, LY = 1070, LR = 170, lO = prog(t, c2 - 0.1, 0.5);
      if (lO > 0) {
        out += g(`<line x1="${gx(800)}" y1="${gy(500)}" x2="${LX + 40}" y2="${LY - LR - 6}" stroke="${K.liqD}" stroke-width="7" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: lO });
        let w = '';
        for (let i = 0; i < 5; i++) w += `<ellipse cx="${f1(LX - 130 + rnd(i, 41) * 260)}" cy="${f1(LY - 130 + rnd(i, 42) * 260)}" rx="40" ry="18" fill="#fff" opacity="0.35"/>`;
        for (let i = 0; i < 11; i++) {
          const k = prog(t, c2 + 0.5 + i * 0.07, 0.3); if (k <= 0) continue;
          const x = LX - 130 + rnd(i, 43) * 260 + Math.sin(t * 0.8 + i * 2.3) * 14, y = LY - 130 + rnd(i, 44) * 260 + Math.cos(t * 0.7 + i * 1.3) * 14;
          w += chain(x, y, rnd(i, 45) * 360 + t * 12 * (i % 2 ? 1 : -1), 0, { o: k, len: 54 });
        }
        out += lensWin('glwv', LX, LY, LR, w, lO, K.liq);
        out += lab(540, 460, 'みずに とけた タンパクしつ', prog(t, cueF(2, 0.3), 0.3), { col: K.liqD, size: 44 });
      }
      out += kidShow('K', t, 940, 1250, { s: 0.5, start: cue(3) - 0.9, n: 0, side: 'left', size: 36 });
      return out;
    },
    // 3. この液体が糸いぼから出るときに、ぐーっと引っぱられる。ばらばらだったタンパク質がそろってならび、かたい糸に変わる
    pull(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const flowT = Math.max(0, t - (c0 + 1.4)), tip = lerp(PL.noz1, 2000, eo(prog(t, c0 + 1.4, 2.2)));
      let d = '';
      if (tip > PL.noz1 + 1) d += `<line x1="${PL.noz1 - 4}" y1="${PL.y}" x2="${f1(tip)}" y2="${PL.y}" stroke="${K.silkD}" stroke-width="${PL.th * 2 + 8}" stroke-linecap="round"/><line x1="${PL.noz1 - 4}" y1="${PL.y}" x2="${f1(tip)}" y2="${PL.y}" stroke="${K.silk}" stroke-width="${PL.th * 2}" stroke-linecap="round"/>`;
      d += `<path d="${plPath(PL.x0, PL.noz1)}" fill="${K.liq}" stroke="${K.liqD}" stroke-width="10" stroke-linejoin="round"/>`;
      d += `<path d="M ${PL.noz0 - 30} ${PL.y - 58} L ${PL.noz1 + 8} ${PL.y - 24} L ${PL.noz1 + 8} ${PL.y - PL.th - 3} L ${PL.noz0 - 30} ${PL.y - 30} Z M ${PL.noz0 - 30} ${PL.y + 58} L ${PL.noz1 + 8} ${PL.y + 24} L ${PL.noz1 + 8} ${PL.y + PL.th + 3} L ${PL.noz0 - 30} ${PL.y + 30} Z" fill="${K.nub}" stroke="${K.nubD}" stroke-width="5" stroke-linejoin="round"/>`;
      for (let i = 0; i < 54; i++) {
        const u = (rnd(i, 51) + flowT * 0.045) % 1, x = 110 + u * 1890;
        if (x > tip - 20 && x > PL.noz1 - 10) continue;
        const h = plH(x), v = rnd(i, 52) * 2 - 1, k = eio(clamp((x - PL.sac) / (PL.noz0 - PL.sac - 60))), inThread = x > PL.noz1;
        const y = PL.y + v * Math.max(0, h - (inThread ? 5 : 16)) * 0.86 + (1 - k) * Math.sin(t * 0.9 + i * 2.2) * 8;
        d += chain(x, y, (rnd(i, 53) * 360 + t * 16 * (i % 2 ? 1 : -1)) * (1 - k), k, { len: inThread ? 40 : 52, w: inThread ? 5 : 7, o: inThread ? 0.85 : 1 });
      }
      out += g(d, { x: 0, y: PY, s: PS });
      out += lab(px(330), 660, 'いとせん', prog(t, 0.4, 0.3), { col: K.liqD, size: 42 });
      out += tag(px(PL.noz0 + 30), py(PL.y + 50), 640, 1000, 'いといぼ', prog(t, cueF(0, 0.2), 0.3), { col: K.nubD, size: 42 });
      const pO = win(t, c0 + 1.4, c1 - 0.1, 0.3);
      if (pO > 0) { const ax = Math.min(px(tip), 900) - 120 + (Math.sin(t * 5) + 1) * 10; out += g(arrow2(ax, py(PL.y) - 70, ax + 140, py(PL.y) - 70, C.redUi, 14) + ctext(800, py(PL.y) - 130, 'ぐーっと ひっぱる', { size: 44, w: 900, fill: C.redUi }), { o: pO }); }
      out += lab(940, 900, 'いと', prog(t, c0 + 3.2, 0.3), { col: K.silkD, size: 44 });
      out += lab(px(330), 930, 'ばらばら', win(t, c1 + 0.3, 1e9, 0.3), { col: K.chain, size: 46 });
      const LX = 760, LY = 520, LR = 140, lO = prog(t, cueF(1, 0.4), 0.4);
      if (lO > 0) {
        out += g(`<line x1="${LX}" y1="${LY + LR + 10}" x2="${LX}" y2="${py(PL.y) - 16}" stroke="${K.silkD}" stroke-width="7" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: lO });
        let w = `<rect x="${LX - 200}" y="${LY - 92}" width="400" height="184" fill="${K.silk}"/><rect x="${LX - 200}" y="${LY - 92}" width="400" height="12" fill="${K.silkD}"/><rect x="${LX - 200}" y="${LY + 80}" width="400" height="12" fill="${K.silkD}"/>`;
        for (let r = 0; r < 5; r++) for (let j = -1; j < 6; j++) { const x = LX - 200 + ((j * 84 + r * 37 + flowT * 60) % 504 + 504) % 504 - 50; w += chain(x, LY - 60 + r * 30, 0, 1, { len: 70, w: 8 }); }
        out += lensWin('plwv', LX, LY, LR, w, lO, '#fff');
        out += lab(300, 470, 'そろって ならぶ', prog(t, cueF(1, 0.5), 0.3), { col: K.chain, size: 44 });
      }
      out += burst(540, 1120, 'かたい いとに！', t, cueF(1, 0.75), { col: K.silkD, size: 50 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#e9f5ee"/>` + branch(-40, 440, 1120, { w: 40, leaves: 6, seed: 3 }) + thread(600, 436, 600, 860, 5, K.silkD) + g(spider(t, { id: 'otv' }), { x: 600, y: 860, s: 1.3 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'えきたいが ひっぱられて', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'いとに なる！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('あみや クモには さわらないでね', { fill: C.red, size: 34 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
