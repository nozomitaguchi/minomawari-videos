// ブランコ ショート：縦の画面（1080×1920）用に描いた場面。道具（ブランコのわく・すわる子・おす子・ぼうグラフ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, VX = 540, VT = 570, VL = 500, VG = 1180;
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const parkV = ({ clouds = true } = {}) => `<rect width="${W}" height="1920" fill="${SW.sky}"/>` + (clouds ? cloud(880, 640, 0.6) + cloud(170, 720, 0.45) : '') +
  `<rect x="0" y="${VG}" width="${W}" height="${1920 - VG}" fill="${SW.grass}"/><rect x="0" y="${VG}" width="${W}" height="14" fill="${SW.grassDk}"/>`;
const bigQ = (size = 150) => text(0, 0, '？', { size, w: 900, fill: C.ochre, extra: `stroke="#fffaf0" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` });
const lab = (str, col, x, y, o) => o <= 0 ? '' : g(`<rect x="${-tw(str, 46, 900) / 2 - 22}" y="-38" width="${tw(str, 46, 900) + 44}" height="76" rx="18" fill="#fff" opacity="0.94"/>` + ctext(0, 2, str, { size: 46, w: 900, fill: col }), { x, y, o });

window.SHORT = {
  words: ['すわって', 'だれにも押してもらっていない', 'だんだん高く', 'けっている', 'ふりこ', 'リズム', 'ぴったり合わせて', '大きくゆれます', '上の体', '後ろへたおして', '前へのばします', '前へ起こして', '足を曲げます', '決まった分だけ'],
  capMax: 11,
  override: {
    // 1. すわって こぐと、だれも おして いないのに だんだん たかく なる。じめんも けって いない。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const A = lerp(7, 34, eio(clamp((t - c0) / (cueE(2) + 0.5 - c0)))), p = pump(WS * t, clamp(A / 22, 0.35, 1));
      let out = parkV() + frameG(VX, VT, VG, 230) + arcPath(VX, VT, VL + 60, -A, A, '#fff', 8);
      out += swingG(VX, VT, VL, A * p.u, sitRider(p.lean, p.leg));
      out += head('ブランコに すわって こぐ', t, c0 + 0.2, c1 - 0.1, SW.add, 46);
      out += head('だれも おして いないのに', t, c1 + 0.2, mid(1, 0.55), C.blueUi, 44);
      out += head('だんだん たかく なる', t, mid(1, 0.55) + 0.1, c2 - 0.1, SW.add, 48);
      out += head('じめんも けって いない', t, c2 + 0.2, mid(2, 0.55), C.blueUi, 46);
      out += head('どうして？', t, mid(2, 0.55) + 0.1, 1e9, C.redUi, 56);
      [[160, 620, 130, -10], [920, 600, 120, 10]].forEach(([x, y, sz, r], i) => { out += g(bigQ(sz), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, mid(2, 0.6) + i * 0.35, 0.3) }); });
      return out;
    },
    // 2. ブランコは ふりこ。いって かえる リズムは きまって いる。リズムに あわせて おすと、ちいさな ちからでも おおきく ゆれる
    pendulum(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d0 = cueE(0) - c0;
      let out = parkV({ clouds: false }) + frameG(VX, VT, VG, 230);
      if (t < c2 - 0.2) {
        const a = 24 * Math.sin(WS * t);
        out += arcPath(VX, VT, VL + 50, -24, 24, '#fff', 8) + swingG(VX, VT, VL, a);
        const [mx, my] = swPt(VX, VT, VL, a, 250);
        out += tag(860, 640, 'うえの ぼう', VX + 22, VT, win(t, c0 + 0.2 * d0, c1 - 0.3, 0.3), { col: SW.frame });
        out += tag(210, 820, 'くさり', mx, my, win(t, c0 + 0.4 * d0, c1 - 0.3, 0.3), { col: C.muted });
        // いって かえる
        const ro = win(t, c1 + 0.4, c2 - 0.2, 0.3);
        if (ro > 0) {
          const [lx, ly] = swPt(VX, VT, VL + 110, -24), [rx, ry] = swPt(VX, VT, VL + 110, 24);
          out += g(lab('いって', SW.add, rx + 40, ry + 20, 1) + lab('かえる', SW.mul, lx - 40, ly + 20, 1), { o: ro });
        }
      } else {
        const d2 = cueE(2) - c2, A = lerp(9, 34, eio(clamp((t - c2) / (d2 + 1)))), ph = WS * (t - c2), a = A * Math.sin(ph);
        const near = clamp((-Math.sin(ph) - 0.72) / 0.28), [bx, by] = swPt(VX, VT, VL, -A);
        out += arcPath(VX, VT, VL + 50, -A, A, '#fff', 8) + swingG(VX, VT, VL, a);
        out += g(sideKid(near), { x: bx - 112, y: VG + 4, s: 1.15 });
        if (near > 0.3) out += g(text(0, 0, 'ポン', { size: 60, w: 900, fill: SW.add, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: bx + 40, y: by - 250, o: near, r: -8 });
      }
      out += head('ブランコは 1つの「ふりこ」', t, c0 + 0.55 * d0, c1 - 0.1, C.accent, 44);
      out += head('いって かえる リズムは きまってる', t, c1 + 0.2, c2 - 0.1, C.accent, 38);
      out += head('リズムに ぴったり あわせて おす', t, c2 + 0.3, mid(2, 0.55), C.accent, 40);
      out += head('ちいさな ちからで おおきく ゆれる', t, mid(2, 0.55) + 0.1, 1e9, SW.add, 38);
      return out;
    },
    // 3. すわって こぐときは、上の体。はしで 後ろへ たおして 足を のばす、反対の はしで 前へ 起こして 足を まげる
    seated(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d1 = cueE(1) - c1, d2 = cueE(2) - c2, ts = cueE(2) + 0.4, AE = 12;
      let out = parkV() + frameG(VX, VT, VG, 230);
      let a, lean, leg, A = 22;
      const p0 = pump(WS * t);
      if (t < c1 - 0.4) { a = A * p0.u; lean = p0.lean; leg = p0.leg; }
      else if (t < ts) {
        const k1 = eio(prog(t, c1 - 0.4, 0.8)), kb = eio(prog(t, c1 + 0.15 * d1, 0.7)), kl = eio(prog(t, c1 + 0.45 * d1, 0.6));
        const mv = eio(prog(t, c2 - 0.3, 1.1)), kf = eio(prog(t, c2 + 0.15 * d2, 0.7)), kg = eio(prog(t, c2 + 0.4 * d2, 0.6));
        a = lerp(lerp(A * p0.u, -AE, k1), AE, mv);
        lean = lerp(lerp(lerp(p0.lean, 0, k1), 48, kb), -26, kf); leg = lerp(lerp(lerp(p0.leg, 0.4, k1), 1, kl), 0, kg);
      } else {
        const tau = t - ts, p = pump(Math.PI / 2 + WS * tau), kk = prog(t, ts, 0.5);
        A = AE; a = A * p.u; lean = lerp(-26, p.lean, kk); leg = lerp(0, p.leg, kk);
      }
      out += arcPath(VX, VT, VL + 60, -Math.max(A, AE), Math.max(A, AE), '#fff', 8) + swingG(VX, VT, VL, a, sitRider(lean, leg));
      const [ux, uy] = swPt(VX, VT, VL, a, 120, -Math.sin(lean * RAD) * 80), rO = win(t, c0 + 0.45 * (cueE(0) - c0), c1 - 0.3, 0.3);
      if (rO > 0) out += g(`<circle cx="${F1(ux)}" cy="${F1(uy)}" r="135" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 14"/>`, { o: rO });
      out += lab('うしろへ たおす', SW.add, 230, 590, win(t, c1 + 0.15 * d1, c2 - 0.3, 0.3)) + lab('あしを のばす', SW.mul, 230, 680, win(t, c1 + 0.45 * d1, c2 - 0.3, 0.3));
      out += lab('まえへ おこす', SW.add, 850, 590, win(t, c2 + 0.15 * d2, 1e9, 0.3)) + lab('あしを まげる', SW.mul, 850, 680, win(t, c2 + 0.4 * d2, 1e9, 0.3));
      if (t > c1 + 0.15 * d1 && t < c2 - 0.3) { const [hx, hy] = swPt(VX, VT, VL, -AE, 250); out += g(`<g transform="translate(${F1(hx - 60)} ${F1(hy - 70)}) rotate(205)">${arrowR(90, SW.add, 14)}</g>`, { o: win(t, c1 + 0.15 * d1, c1 + 0.15 * d1 + 1.6, 0.25) }); }
      if (t > c2 + 0.15 * d2 && t < ts) { const [hx, hy] = swPt(VX, VT, VL, AE, 250); out += g(`<g transform="translate(${F1(hx - 10)} ${F1(hy - 90)}) rotate(-20)">${arrowR(90, SW.add, 14)}</g>`, { o: win(t, c2 + 0.15 * d2, c2 + 0.15 * d2 + 1.6, 0.25) }); }
      out += head('あしよりも うえの からだ', t, c0 + 0.3, c1 - 0.1, C.red, 46);
      out += head('ゆれの はしで うしろへ', t, c1 + 0.2, c2 - 0.1, SW.add, 46);
      out += head('はんたいの はしで まえへ', t, c2 + 0.2, 1e9, SW.add, 46);
      return out;
    },
    // 4. 1回 いって かえる たびに、きまった ぶんだけ ゆれが たされる
    adds(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, K = 0.62;
      let out = parkV({ clouds: false });
      const n = t * WS / (2 * Math.PI), A = 24 + 2.4 * Math.min(4, n), p = pump(Math.PI / 2 + WS * t);
      out += g(frameG(VX, VT, VG, 230) + arcPath(VX, VT, VL + 60, -A, A, '#fff', 8) + swingG(VX, VT, VL, A * p.u, sitRider(p.lean, p.leg)), { x: 290 - K * VX, y: VG - K * VG, s: K });
      const st = c0 + 0.3 * d0;
      out += g(card(480, 500) + ctext(0, -200, 'ゆれの おおきさ', { size: 38, w: 900, fill: C.muted }) + g(bars([80, 150, 220, 290], t, st, 0.75, { adds: [0, 70, 70, 70], w: 62, gap: 30 }), { y: 160 }) +
        g(ctext(0, 212, 'おなじ ぶん たす', { size: 40, w: 900, fill: SW.add }), { o: prog(t, st + 1.6, 0.4) }), { x: 790, y: 820, o: prog(t, 0.2, 0.4) });
      out += head('1かい いって かえる たびに', t, c0 + 0.2, mid(0, 0.5), C.accent, 44);
      out += head('きまった ぶんだけ ゆれが たされる', t, mid(0, 0.5) + 0.1, 1e9, SW.add, 38);
      return out;
    },
  },
  outro(t) {
    let out = parkV({ clouds: false });
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('はしで からだを たおして', 66, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ゆれを たしている！', 84, SW.add), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    const p2 = pump(WS * t);
    out += pop(frameG(0, 0, 250, 110) + swingG(0, 0, 200, 30 * p2.u, g(sitRider(p2.lean, p2.leg), { s: 0.5 })), t, 0.9, 540, 960);
    return out;
  },
};
})();
