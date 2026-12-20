// こおり ショート：縦の画面（1080×1920）用に描いた場面。道具（こおり・れいとうざら・あわ・ミネラル・ひかり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;

window.SHORT = {
  words: ['冷凍庫', '氷', '真ん中', '白く', '外がわ', '水のまま', '空気', 'ミネラル', '追い出されて', 'こく', '泡', 'つぶ', '光', 'はね返します'],
  capMax: 11,
  override: {
    // 1. 冷凍庫で作った氷をお皿に。まわりはすきとおっているのに、真ん中だけ白くにごっている
    hook(t) {
      const c0 = cue(0), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${ICE.wall}"/><rect x="0" y="950" width="${W}" height="970" fill="${ICE.table}"/><rect x="0" y="950" width="${W}" height="10" fill="${ICE.tableD}"/>` + plate(560, 1050, 420, 96);
      const drop = (st, x, y, sz, r, seed) => { const e = prog(t, st, 0.5), b = e < 0.7 ? Math.pow(e / 0.7, 2) : 1 - Math.sin((e - 0.7) / 0.3 * Math.PI) * 0.1; return e <= 0 ? '' : g(iceCube(sz, { seed }), { x, y: y - (1 - b) * 520, r, o: Math.min(1, e * 4) }); };
      out += drop(c0 + 0.5, 380, 980, 150, -9, 2) + drop(c0 + 1.1, 740, 988, 150, 11, 5) + drop(c0 + 0.8, 560, 950, 196, 2, 1);
      out += kidShow('S', t, 100, 1250, { s: 0.55, start: 0.2, n: 0, side: 'right', size: 38, look: [7, -3] });
      const zk = prog(t, c2 + 0.2, 0.5);
      if (zk > 0) {
        const LXc = 560, LYc = 650, R = 210;
        let z = `<circle cx="${LXc}" cy="${LYc}" r="${R + 10}" fill="#fff" filter="url(#shadow)"/><circle cx="${LXc}" cy="${LYc}" r="${R}" fill="#f3ead6"/>` + g(iceCube(270, { seed: 1 }), { x: LXc, y: LYc }) + `<circle cx="${LXc}" cy="${LYc}" r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`;
        z += tag(LXc + 110, LYc - 106, 680, 440, 'まわりは すきとおって いる', prog(t, cueF(2, 0.12), 0.3), { col: ICE.edgeD, size: 40 });
        z += tag(LXc - 10, LYc + 14, 560, 1200, 'まんなかだけ しろい', prog(t, cueF(2, 0.55), 0.3), { col: C.ink, size: 46 });
        out += g(z, { o: zk });
      }
      return out;
    },
    // 2. 水は、冷たい空気にふれる外がわから氷になっていく。真ん中は、さいごまで水のまま
    outside(t) {
      const c0 = cue(0), c1 = cue(1), CX = 540, CY = 790, Wc = 540, H = 440;
      let out = `<rect width="${W}" height="1920" fill="${ICE.freezer}"/>`;
      for (let i = 0; i < 10; i++) out += snowflake(60 + rnd(i, 1) * 960, 420 + rnd(i, 2) * 800 + Math.sin(t * 0.8 + i) * 10, 0.6 + rnd(i, 3) * 0.5, '#bcd7e8', 0.8);
      const p = 0.84 * eio(prog(t, c0 + 0.6, Math.max(3, cueE(1) - c0 - 1.0)));
      out += trayCell(CX, CY, Wc, H, p);
      out += pop(badge('れいとうこの なか', { fill: C.blueUi, size: 44, pad: 40 }), t, 0.2, CX, 440);
      const ak = prog(t, 0.4, 0.4);
      out += g(coldArrow(CX - 120, 500, CX - 120, 548, t, 0) + coldArrow(CX + 120, 500, CX + 120, 548, t, 0.5) + coldArrow(CX - Wc / 2 - 110, CY - 40, CX - Wc / 2 - 30, CY - 40, t, 0.3) + coldArrow(CX + Wc / 2 + 110, CY + 40, CX + Wc / 2 + 30, CY + 40, t, 0.8), { o: ak });
      const ik = prog(t, c0 + 1.0, 0.3);
      if (ik > 0) { const d = 30 + Math.sin(t * 4) * 8; out += g(arrow2(CX - Wc / 2 + 10, CY, CX - Wc / 2 + 10 + d * 2, CY, '#fff', 12) + arrow2(CX + Wc / 2 - 10, CY, CX + Wc / 2 - 10 - d * 2, CY, '#fff', 12) + arrow2(CX, CY - H / 2 + 10, CX, CY - H / 2 + 10 + d * 1.7, '#fff', 12) + arrow2(CX, CY + H / 2 - 10, CX, CY + H / 2 - 10 - d * 1.7, '#fff', 12), { o: ik * (1 - prog(t, c1 - 0.2, 0.4)) }); }
      out += lab(CX, 1140, 'そとがわから こおる', win(t, cueF(0, 0.35), c1 - 0.1, 0.3), { col: ICE.edgeD, size: 48 });
      out += tag(CX + 6, CY + 4, CX, 1140, 'まんなかは さいごまで みず', prog(t, c1 + 0.3, 0.3), { col: ICE.waterD, size: 44 });
      return out;
    },
    // 3. 空気やミネラルは氷から追い出されて、まだこおっていない水のほうへ。真ん中の水はどんどんこくなる
    push(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const x0 = 60, x1 = 1020, y0 = 560, y1 = 1020, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, H = y1 - y0;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const F = 330 * (0.3 * eio(prog(t, 0.2, 1.4)) + 0.7 * eio(prog(t, c0 + 1.0, Math.max(3, cueE(1) - c0 - 1.0))));
      let w = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" fill="${ICE.water}"/>`;
      w += `<rect x="${x0}" y="${y0}" width="${f1(F)}" height="${H}" fill="${ICE.ice}"/><rect x="${f1(x1 - F)}" y="${y0}" width="${f1(F)}" height="${H}" fill="${ICE.ice}"/>`;
      for (let j = 0; j < 12; j++) for (let i = 0; i < 25; i++) {
        const gx = x0 + 22 + i * 38.5 + (j % 2) * 19, gy = y0 + 22 + j * 38, inIce = gx < x0 + F - 6 || gx > x1 - F + 6;
        if (inIce) w += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="7" fill="#fff" stroke="${ICE.edge}" stroke-width="2.5"/>`;
        else w += `<circle cx="${f1(gx + Math.sin(t * 3 + i * 1.3 + j) * 8)}" cy="${f1(gy + Math.cos(t * 2.6 + i + j * 1.7) * 8)}" r="6.5" fill="${ICE.waterD}" opacity="0.75"/>`;
      }
      if (F > 2) w += `<rect x="${f1(x0 + F - 5)}" y="${y0}" width="10" height="${H}" fill="#fff"/><rect x="${f1(x1 - F - 5)}" y="${y0}" width="10" height="${H}" fill="#fff"/>`;
      const k = (hw - F - 26) / (hw - 26);
      for (let i = 0; i < 30; i++) {
        const bx = (rnd(i, 31) - 0.5) * 2 * (hw - 40), by = (rnd(i, 32) - 0.5) * (H - 70);
        const x = cx + bx * k + Math.sin(t * 2.1 + i * 2.3) * 7, y = cy + by + Math.cos(t * 1.7 + i * 1.3) * 9;
        w += i % 5 < 2 ? minDot(x, y, 11) : bubbleDot(x, y, 15);
      }
      out += `<clipPath id="pwv"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" rx="26"/></clipPath><rect x="${x0 - 8}" y="${y0 - 8}" width="${x1 - x0 + 16}" height="${H + 16}" rx="32" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#pwv)">${w}</g><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" rx="26" fill="none" stroke="${C.blueUi}" stroke-width="10"/>`;
      const ak = win(t, c0 + 0.6, c2 + 0.5, 0.3);
      if (ak > 0 && F > 20) { const d = Math.sin(t * 5) * 8; [0.25, 0.5, 0.75].forEach(f => { const y = y0 + H * f; out += g(arrow2(x0 + F - 70 + d, y, x0 + F + 20 + d, y, C.redUi, 13) + arrow2(x1 - F + 70 - d, y, x1 - F - 20 - d, y, C.redUi, 13), { o: ak }); }); }
      const ik = prog(t, 0.8, 0.3);
      out += lab(x0 + 120, y0 - 56, 'こおり', ik, { col: ICE.edgeD, size: 42 }) + lab(x1 - 120, y0 - 56, 'こおり', ik, { col: ICE.edgeD, size: 42 }) + lab(cx, y0 - 56, 'みず', prog(t, 0.3, 0.3), { col: ICE.waterD, size: 42 });
      out += g(g(bubbleDot(0, 0, 18), { x: -380 }) + text(-350, 2, 'くうき', { size: 42, w: 900, anchor: 'start' }) + g(minDot(0, 0, 14), { x: -140 }) + text(-112, 2, 'ミネラル', { size: 42, w: 900, anchor: 'start' }), { x: 470, y: 1195, o: prog(t, 0.4, 0.3) });
      out += lab(500, 1110, 'まんなかへ おいだされる', win(t, cueF(0, 0.3), c1 - 0.1, 0.3), { col: C.redUi, size: 46 });
      out += lab(500, 1110, 'まんなかの みずが こく なる', prog(t, c1 + 0.3, 0.3), { col: C.ink, size: 46 });
      out += kidShow('K', t, 950, 1250, { s: 0.5, start: c2 - 0.9, n: 0, side: 'left', size: 38 });
      return out;
    },
    // 4. さいごに真ん中がこおるとき、泡やつぶがとじこめられる。泡やつぶが光をあちこちにはね返す。だから白く見える
    trap(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), CX = 560, CY = 760, S = 500, h = S / 2;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tF = cueF(0, 0.62), fz = eio(prog(t, c0 + 0.5, Math.max(1.5, tF - c0 - 0.5))), ws = 170 * (1 - fz), done = prog(t, tF, 0.5);
      let cb = `<rect x="${CX - h}" y="${CY - h}" width="${S}" height="${S}" rx="70" fill="${ICE.ice}" stroke="${ICE.edge}" stroke-width="16"/><rect x="${CX - h + 36}" y="${CY - h + 36}" width="${S - 72}" height="${S - 72}" rx="50" fill="none" stroke="#fff" stroke-width="10" opacity="0.85"/>`;
      cb += `<path d="M ${CX - h + 76} ${CY - h + 170} L ${CX - h + 170} ${CY - h + 76}" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity="0.95"/>`;
      if (ws > 1) cb += `<rect x="${f1(CX - ws / 2 - 50)}" y="${f1(CY - ws / 2 - 40)}" width="${f1(ws + 100)}" height="${f1(ws + 80)}" rx="${f1(40 + ws * 0.2)}" fill="${ICE.water}" opacity="${f1(1 - done)}"/>`;
      cb += `<ellipse cx="${CX}" cy="${CY}" rx="150" ry="124" fill="#fff" opacity="${f1(0.5 * done)}"/><ellipse cx="${CX}" cy="${CY}" rx="112" ry="92" fill="#fff" opacity="${f1(0.85 * done)}"/>`;
      for (let i = 0; i < 26; i++) {
        const p = pol(0, 0, 18 + rnd(i, 41) * 92, rnd(i, 42) * 360), jig = (1 - done) * 5;
        cb += i % 4 === 3 ? minDot(CX + p[0] + Math.sin(t * 2.4 + i) * jig, CY + p[1] * 0.82 + Math.cos(t * 2 + i * 1.6) * jig, 8) : bubbleDot(CX + p[0] + Math.sin(t * 2.4 + i) * jig, CY + p[1] * 0.82 + Math.cos(t * 2 + i * 1.6) * jig, 9 + rnd(i, 43) * 5);
      }
      out += cb;
      out += burst(CX + 260, CY - 290, 'カチン', t, tF, { col: ICE.edgeD, size: 56, end: tF + 1.4 });
      out += tag(CX + 60, CY + 50, 540, 1150, 'あわや つぶが とじこめられる', win(t, cueF(0, 0.7), c1 + 0.1, 0.3), { col: C.ink, size: 42 });
      const lk = prog(t, c1 + 0.1, 0.4);
      if (lk > 0) {
        let l = sunDisc(110, 450, 40, 0, { glow: 0.8 });
        const rb = eo(prog(t, c1 + 0.4, 0.7)), sc = eo(prog(t, c1 + 1.0, 0.7));
        l += `<line x1="150" y1="490" x2="${f1(lerp(150, CX - 80, rb))}" y2="${f1(lerp(490, CY - 50, rb))}" stroke="${ICE.light}" stroke-width="12" stroke-linecap="round"/>`;
        if (sc > 0) [-150, -112, -70, -30, 14, 58, 100, 140, 178].forEach((a, i) => { const pls = 0.85 + 0.15 * Math.sin(t * 6 + i), p0 = pol(CX, CY, 70, a), p1 = pol(CX, CY, 70 + (150 + (i % 3) * 36) * sc * pls, a); l += arrow2(p0[0], p0[1], p1[0], p1[1], ICE.light, 9); });
        l += lab(540, 1150, 'ひかりを あちこちに はねかえす', prog(t, cueF(1, 0.5), 0.3) * (1 - prog(t, c2 - 0.1, 0.3)), { col: C.ochre, size: 42 });
        out += g(l, { o: lk });
      }
      const wk = prog(t, c2 + 0.1, 0.3);
      out += g(g(eyeIcon(0.5), { x: -200, y: 0 }) + g(badge('しろく みえる', { fill: C.ink, size: 54, pad: 44 }), { x: 60, y: 0 }), { x: 540, y: 1150, o: wk, s: lerp(0.9, 1, eo(wk)) });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${ICE.wall}"/>` + g(iceCube(420, { seed: 1 }), { x: 540, y: 820 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ちいさな あわや つぶが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'とじこめられて いる！', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('れいとうこの こおりは おとなに だして もらおうね', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
