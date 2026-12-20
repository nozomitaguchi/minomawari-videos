// ごみしゅうしゅうしゃ ショート：縦の画面（1080×1920）用に描いた場面。道具（くるま・ふくろ・いた・さぎょうする ひと・まち）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;

window.SHORT = {
  words: ['ごみ収集車', 'ごみ袋', '口', '空', 'たくさん', '排出板', '負けないぞ', 'ふんばり', '少しずつ', 'はさまれて', 'ぎゅっと'],
  capMax: 11,
  override: {
    // 1. ごみ収集車がやってきた。後ろの口にごみ袋をポイッ。何十軒ぶん入れても、口はすぐ空。どうしてたくさん積める？
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3), y = 1080, s = 3.0, X = 30;
      const arr = eo(prog(t, 0.1, 1.5)), x = lerp(1200, X, arr), rot = -deg((1200 - x) / (15 * s));
      let out = townBg(y) + `<rect x="0" y="${y}" width="${W}" height="${1920 - y}" fill="#d9d2c0"/>`;
      const tT = Math.max(c0 + 0.3, 1.8), per = 0.66, tEnd = c3 - 0.2, nMax = Math.floor((tEnd - tT) / per);
      const kNow = Math.min(nMax, Math.floor((t - tT) / per)), fr = t < tT ? 0 : kNow >= nMax ? 1 : (t - tT) / per - kNow;
      const [ox, oy] = TP(x, y, s, 254, -46);
      const left = 10 - Math.floor(9 * clamp((kNow + 1) / Math.max(1, nMax)));
      for (let i = 9; i >= 0; i--) { if (i >= left) continue; const row = i % 3 === 2 ? 1 : 0; out += bagBlob(960 + ((i * 47) % 110), y + 60 - row * 36, 28, i * 3 + 1); }
      out += gtruck(x, y, s, { rot, hiHop: win(t, c2 + 0.4, c3 - 0.2, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)) });
      const wx = lerp(1300, 950, arr), throwing = t > tT && kNow < nMax, REL = 0.32;
      const arm = throwing ? (fr < REL ? lerp(70, -35, eo(fr / REL)) : lerp(-35, 70, eio(clamp((fr - REL) / 0.6)))) : 62;
      const Wk = worker(wx, y, s, { arm, walk: arr < 1 ? t * 9 : 0 });
      out += Wk.svg;
      if (throwing && fr < REL) out += bagBlob(Wk.hand[0] - 8, Wk.hand[1] + 22, 26, kNow * 2);
      if (t > tT) for (let k = Math.max(0, kNow - 1); k <= Math.min(kNow, nMax - 1); k++) {
        const u = (t - (tT + (k + REL) * per)) / 0.5; if (u < 0 || u > 1) continue;
        const hx = wx - 70, hy = y - 230, bx = lerp(hx, ox, u), by = lerp(hy, oy, u) - Math.sin(u * Math.PI) * 50;
        out += bagBlob(bx, by, 26 * (1 - 0.25 * prog(u, 0.8, 0.2)), k * 2, 1, 1, 1 - prog(u, 0.88, 0.12));
      }
      if (throwing && t < c2 && fr >= REL && fr < 0.9) out += g(text(0, 0, 'ポイッ', { size: 54, w: 900, fill: C.redUi, extra: 'stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: 880 - (kNow % 2) * 60, y: 700 - (kNow % 3) * 30, o: 1 - prog(fr, 0.65, 0.25), s: lerp(0.8, 1.1, eo(clamp((fr - REL) / 0.2))) });
      out += lab(540, 1190, 'なんじっけんぶんも！', win(t, c2 + 0.2, c3 - 0.2, 0.3), { col: C.ink, size: 50 });
      out += tag(ox - 20, oy - 10, 760, 560, 'くちは すぐ からっぽ', win(t, cueF(2, 0.5), c3 - 0.2, 0.3), { col: C.redUi, size: 44 });
      const [qx, qy] = TP(x, y, s, 133, -73);
      out += pop(bigQ(170), t, c3 + 0.6, qx, qy);
      out += lab(qx, 1190, 'この はこに ぜんぶ？', prog(t, c3 + 1.0, 0.3), { col: GT.bodyD, size: 48 });
      out += wipe('hkw2', 170, 560, 130, kidShow('S', t, 120, 670, { s: 0.38, start: 0.5, n: 0, bubble: false, look: [8, -2] }) + kidShow('B', t, 225, 670, { s: 0.38, start: 0.7, n: 1, bubble: false, look: [8, -2] }));
      out += lab(170, 712, 'おうちの まどから', prog(t, 1.0, 0.3), { col: C.accent, size: 28 });
      out += talkBubble('B', 400, 450, 232, 670 - (KID_HEAD.B[0] + 10) * 0.38, 40);
      return out;
    },
    // 2. 箱の奥にも板「排出板」。ごみが押しこまれても、いっきには下がらない。「負けないぞ」とふんばりながら少しずつ下がる。前と後ろの板にはさまれて、ぎゅっとつまる
    squeeze(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      const x = 40, y = 1000, s = 3.8, q = sqState(t), pulse = 0.65 + 0.35 * Math.sin(t * 6);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/><rect x="0" y="${y}" width="${W}" height="${1920 - y}" fill="${GT.gnd}"/><rect x="0" y="${y}" width="${W}" height="6" fill="${GT.gndD}"/>`;
      const pxl = platePx(q.ncol) - WC * q.sh;
      const fin = j => [BX1 - WC / 2, BTOP + RH * (j + 0.5), WC - 1, RH - 1, colCi(q.ncol, j)];
      const stack = `<g transform="translate(${f1(-WC * q.sh)} 0)">${stackSvg(q.ncol)}</g>`;
      const active = q.k < SQ.max && t >= SQ.t0;
      const hiP = Math.max(win(t, c0 + 0.2, c1 - 0.2, 0.3), win(t, c3 + 0.3, c4, 0.3)) * pulse, hiR = win(t, c3 + 0.3, c4, 0.3) * pulse;
      out += gtruck(x, y, s, { cut: true, px: pxl, stack, hiPlate: hiP, mech: pressMech(q.u, { hi: hiR }) + (active ? pressBags(q.u, 6, q.k + 60, fin) : '') });
      const P = (lx, ly) => TP(x, y, s, lx, ly);
      const [ppx, ppy] = P(pxl + 3, BTOP), [pmx, pmy] = P(pxl, -72);
      out += lab(540, 470, 'はこの おくの いた', win(t, c0 + 0.3, cueF(0, 0.5), 0.3), { col: GT.plateD, size: 48 });
      out += tag(ppx, ppy + 6, 540, 470, 'はいしゅつばん', win(t, cueF(0, 0.55), c2 - 0.2, 0.3), { col: GT.plateD, size: 52 });
      const pressing = q.st.sw > 0.05 && q.st.up < 0.95 ? Math.min(1, q.st.sw * 2) * (1 - q.st.up) : 0;
      const fO = win(t, c1 + 0.2, c3 - 0.1, 0.3);
      if (fO > 0) {
        const [sx, sy] = P(262, -62);
        out += g(arrow2(sx - 10, sy - 150, sx - 140, sy - 150, GT.pressD, 16) + ctext(sx - 75, sy - 205, 'おす', { size: 46, w: 900, fill: GT.pressD }), { o: fO * (0.35 + 0.65 * pressing) });
        out += g(arrow2(pmx - 170, pmy + 140, pmx - 20, pmy + 140, GT.plateD, 16), { x: Math.sin(t * 40) * 3 * pressing, o: fO * (0.35 + 0.65 * pressing) });
        out += lab(pmx - 110, 1075, 'ふんばる', fO * prog(t, cueF(1, 0.45), 0.3), { col: GT.plateD, size: 46 });
      }
      const mO = win(t, c2 + 0.1, c3 - 0.1, 0.3);
      if (mO > 0) {
        out += g(burst(0, 0, 'まけないぞ！', t, c2 + 0.1, { col: GT.plateD, size: 42, shake: 3 * pressing }), { x: 360, y: 500, o: mO });
        const k2 = prog(t, cueF(2, 0.5), 0.3);
        out += g(arrow2(ppx + 10, 600, ppx - 150, 600, C.accent, 16), { o: mO * k2 });
        out += lab(540, 1190, 'すこしずつ さがる', mO * k2, { col: C.accent, size: 48 });
      }
      const gO = prog(t, c3 + 0.3, 0.3);
      if (gO > 0) {
        const [tx2, ty2] = P(PR.S0[0], PR.S0[1]);
        out += tag(ppx, ppy + 6, 300, 470, 'まえの いた', gO, { col: GT.plateD, size: 44 });
        out += tag(tx2 + 4, ty2 + 30, 820, 470, 'うしろの いた', gO, { col: GT.pressD, size: 44 });
        const [mx, my] = P((pxl + 6 + BX1) / 2, -72);
        out += burst(mx, my, 'ぎゅっ', t, cueF(3, 0.72), { col: C.red, size: 70 });
        out += lab(540, 1190, 'すきまが つぶれる', win(t, cueF(3, 0.5), 1e9, 0.3), { col: C.ink, size: 48 });
      }
      out += kidShow('S', t, 960, 1250, { s: 0.5, start: c4 - 0.8, n: 0, side: 'left', size: 38, look: [-7, -3] });
      return out;
    },
  },
  outro(t) {
    let out = townBg(1080) + `<rect x="0" y="1080" width="${W}" height="840" fill="#d9d2c0"/>` + gtruck(60, 1080, 3.4, {}) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'いたで ごみを つぶして', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ぎゅっと つめる！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('さぎょうちゅうの くるまの うしろには ちかづかないでね', { fill: C.red, size: 26 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
