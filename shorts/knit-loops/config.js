// セーター ショート：縦の画面（1080×1920）用に描いた場面。道具（そでと手・あみ目・あみ目の かたち・やじるし・セーター）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, f1 = v => (+v).toFixed(1), cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });

window.SHORT = {
  words: ['そで口', '手首にぴったり', '幅の広い手', '毛糸', '編みもの', '長い糸', '横長につぶれます', '幅が広がります', 'ほとんどのびていません', '輪の形', '大きくのびます'],
  capMax: 11,
  override: {
    // 1. そで口は手首にぴったり → もっと幅の広い手が通る → 毛糸も同じだけのびている？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${KN.room}"/><rect y="1130" width="${W}" height="790" fill="${KN.floor}"/>`;
      const sw = c1 + 0.2;
      const hx = t < sw ? 1500 : lerp(850, 1500, eio(prog(t, c1 + 0.7, 2.8)));
      out += g(sleeveHand(hx, 0), { x: -70, y: 800, s: 0.68 });
      const fl = win(t, c1 - 0.1, c1 + 0.5, 0.3);
      if (fl > 0) out += `<rect x="0" y="560" width="${W}" height="500" fill="${KN.room}" opacity="${fl}"/>`;
      out += head('そでぐちは てくびに ぴったり', t, c0 + 0.5, c1 - 0.2, C.accent, 46);
      out += head('はばの ひろい てが とおる', t, c1 + 0.8, c2 - 0.2, C.blueUi, 46);
      out += g(`<circle cx="626" cy="800" r="${f1(130 + 5 * Math.sin(t * 6))}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14"/>`, { o: win(t, c0 + 1.0, c1 - 0.2, 0.3) });
      out += head('けいとも のびている？', t, c2 + 0.2, 1e9, C.redUi, 50);
      const cO = prog(t, cueF(2, 0.4), 0.4);
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(2, 0.4), 540, 1130);
      return out;
    },
    // 2. 毛糸で輪を作って、下の列の輪にくぐらせる → 編みもの → 糸は輪の上まで行ってもどる → はしからはしより長い糸
    loop(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const mv = eio(prog(t, c3 - 0.2, 0.9));
      const d0 = c0 + 0.5, per = (cueE(0) - c0 - 1.0) / LP.rows;
      const hiK = eio(prog(t, c2 + 0.3, cueE(2) - c2 + 0.2));
      const Pk = knit({ ...LP, draw: r => prog(t, d0 + (LP.rows - 1 - r) * per, per * 0.95), hi: 1, hiK });
      out += g(Pk, { x: 540, y: lerp(850, 760, mv), s: lerp(0.86, 0.68, mv) });
      out += head('けいとで わを つくる', t, c0 + 0.6, cueF(0, 0.45), C.accent, 48);
      out += head('したの れつの わに くぐらせる', t, cueF(0, 0.45) + 0.1, c1 - 0.2, C.blueUi, 44);
      out += head('これが「あみもの」', t, c1 + 0.1, c2 - 0.2, KN.dark, 52);
      out += head('わの うえまで いって、もどる', t, c2 + 0.4, c3 - 0.3, C.red, 46);
      const bk = prog(t, c3 + 0.5, 0.4);
      if (bk > 0) {
        const X0 = 100, L2 = 880, L1 = L2 / LP_RATIO;
        const g1 = eo(prog(t, c3 + 0.6, 0.8)), g2 = eo(prog(t, c3 + 2.0, 2.0));
        out += g(text(X0, 1020, 'はしから はしまで', { size: 40, w: 900, anchor: 'start' }) + `<line x1="${X0}" y1="1070" x2="${f1(X0 + L1 * g1)}" y2="1070" stroke="${C.blueUi}" stroke-width="24" stroke-linecap="round"/>`, { o: bk });
        const b2 = prog(t, c3 + 1.8, 0.4);
        out += g(text(X0, 1140, 'いとを まっすぐに すると', { size: 40, w: 900, anchor: 'start', fill: C.red }) + `<line x1="${X0}" y1="1190" x2="${f1(X0 + L2 * g2)}" y2="1190" stroke="${C.red}" stroke-width="24" stroke-linecap="round"/>`, { o: b2 });
        out += head('ながい いとが はいって いる', t, c3 + 0.4, 1e9, C.red, 46);
      }
      return out;
    },
    // 3. 横に引っぱると輪が横長につぶれる → 幅が広がる → 糸はほとんどのびていない。輪の形が変わっただけ → たてにもよこにも大きくのびる
    shape(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const CX = 540, CY = 840, S = 0.8, cols = 4, rows = 4;
      let k = eio(prog(t, c0 + 0.5, 2.4)), v = 0;
      if (t > c1 - 0.5) k = Math.max(0, 1 - eio(prog(t, c1 - 0.5, 0.6))) + eio(prog(t, c1 + 0.4, 2.0)) * (t > c1 + 0.1 ? 1 : 0);
      if (t > c2 - 0.3) k = 0.5 + 0.5 * Math.cos((t - (c2 - 0.3)) * 1.5);
      if (t > c3 - 0.5) {
        const k3 = 0.5 + 0.5 * Math.cos((c3 - 0.5 - (c2 - 0.3)) * 1.5), T3 = c3 - 0.5, D3 = cueE(3) - c3;
        k = k3 * (1 - eio(prog(t, T3, 0.6))) + win(t, T3 + 0.9, T3 + 0.9 + D3 * 0.42, 0.8);
        v = win(t, T3 + 1.1 + D3 * 0.5, T3 + 9, 0.9);
      }
      const sh = knitShape(k, v);
      const hi = t > c2 - 0.3 && t < c3 - 0.5 ? 1 : -1;
      out += g(knit({ rows, cols, ...sh, sw: 18, hi, hiK: prog(t, c2 - 0.3, 0.6) }), { x: CX, y: CY, s: S });
      const hw = (cols * sh.w / 2 + 40) * S;
      const D3 = cueE(3) - c3;
      const hA = Math.max(win(t, c0 + 0.3, c2 - 0.4, 0.3), win(t, c3 + 0.3, c3 + 0.3 + D3 * 0.42, 0.3));
      if (hA > 0) out += g(arrow(CX + hw + 24, CY, CX + hw + 100, CY) + arrow(CX - hw - 24, CY, CX - hw - 100, CY), { o: hA });
      const vA = prog(t, c3 + 0.5 + D3 * 0.5, 0.3);
      if (vA > 0) out += g(arrow(CX - hw - 60, CY - 60, CX - hw - 60, CY - 170) + arrow(CX - hw - 60, CY + 60, CX - hw - 60, CY + 170) + arrow(CX + hw + 60, CY - 60, CX + hw + 60, CY - 170) + arrow(CX + hw + 60, CY + 60, CX + hw + 60, CY + 170), { o: vA });
      const wO = win(t, c1 + 0.2, c2 - 0.4, 0.3);
      if (wO > 0) { const y = 1170, x1 = CX - hw + 30, x2 = CX + hw - 30; out += g(`<line x1="${f1(x1)}" y1="${y}" x2="${f1(x2)}" y2="${y}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/><line x1="${f1(x1)}" y1="${y - 24}" x2="${f1(x1)}" y2="${y + 24}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/><line x1="${f1(x2)}" y1="${y - 24}" x2="${f1(x2)}" y2="${y + 24}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/>` + ctext(CX, y + 50, 'はば', { size: 40, w: 900, fill: C.blueUi }), { o: wO }); }
      out += head('まるい わが よこながに つぶれる', t, c0 + 0.8, c1 - 0.2, C.accent, 44);
      out += head('ぬのの はばが ひろがる', t, c1 + 0.2, c2 - 0.3, C.blueUi, 48);
      out += head('いとは ほとんど のびていない', t, c2 + 0.2, cueF(2, 0.5), C.red, 46);
      out += head('かわったのは わの かたち', t, cueF(2, 0.5) + 0.1, c3 - 0.3, C.accent, 46);
      out += head('たてにも よこにも のびる', t, c3 + 0.3, 1e9, KN.dark, 48);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${KN.room}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('けいとの わの', 92, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('かたちが かわるから！', 80, KN.line), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(sweater(), { s: 0.5 }), t, 0.9, 540, 1110);
    return out;
  },
};
})();
