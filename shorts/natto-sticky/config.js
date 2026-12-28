// なっとうの ネバネバ ショート：縦の画面（1080×1920）用に描いた場面。道具（まめ・なっとうきん・いと・どうぐ・つぶ・おわん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
// みじかい おはし（さきが x, y）
const chopV = (x, y) => [[0, 0, 330, -260], [24, 12, 372, -236]].map(([a, b, c, d]) => `<line x1="${f1(x + a)}" y1="${f1(y + b)}" x2="${f1(x + c)}" y2="${f1(y + d)}" stroke="#8a5a2c" stroke-width="20" stroke-linecap="round"/><line x1="${f1(x + a)}" y1="${f1(y + b)}" x2="${f1(x + c)}" y2="${f1(y + d)}" stroke="#c99a62" stroke-width="12" stroke-linecap="round"/>`).join('');
// まめの うえの なっとうきんの ばしょ
const KPV = Array.from({ length: 40 }, (_, i) => { const a = rnd(i, 11) * Math.PI * 2, r = Math.sqrt(0.06 + rnd(i, 12) * 0.94); return [Math.cos(a) * 150 * r, Math.sin(a) * 100 * r, rnd(i, 13) * 180]; });
// つぶの くさり（3だんの へびの みち）
const CBV = Array.from({ length: 21 }, (_, i) => { const row = Math.floor(i / 7), k = i % 7; return [150 + (row % 2 ? 6 - k : k) * 130, 720 + row * 140]; });
const TGV = Array.from({ length: 9 }, (_, j) => wavePts(90 + rnd(j, 21) * 90, 630 + j * 62, 990 - rnd(j, 22) * 90, 630 + ((j * 4) % 9) * 62, 40 + rnd(j, 23) * 26, 2 + (j % 3), j * 1.3, 'pin', 70));

window.SHORT = {
  words: ['ネバネバ', '白い糸', '納豆菌', '小さな生きもの', 'どんどんふえて', '道具', 'ポリグルタミン酸', 'グルタミン酸', '長いくさり', 'からみ合って'],
  capMax: 11,
  override: {
    // 1. 納豆をかきまぜる → 白い糸がのびてネバネバ → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 520, BY = 960;
      let out = bgV('#f8e7c6') + `<rect y="1180" width="${W}" height="800" fill="#d6ad74"/><rect y="1180" width="${W}" height="10" fill="#c2975c"/>`;
      const stir = win(t, c0 + 0.4, c1 + 0.3, 0.4), lift = eio(prog(t, c1 + 0.3, 2.0));
      out += g(bowlG(), { x: BX, y: BY, o: prog(t, 0.1, 0.3) });
      HB.forEach(([x, y, r], i) => { out += g(beanG(0.8, r + Math.sin(t * 5 + i) * 14 * stir), { x: BX + x + Math.sin(t * 6 + i * 1.3) * 14 * stir, y: BY + y + Math.cos(t * 6 + i) * 5 * stir, o: prog(t, 0.1, 0.3) }); });
      const a = t * 6, hold = eio(prog(t, c1, 0.3)), inK = eo(prog(t, c0 + 0.1, 0.5));
      const tx = lerp(BX + Math.cos(a) * 150 * stir, BX + 30, hold), ty = lerp(lerp(BY - 240, BY - 14 + Math.sin(a) * 34 * stir, inK), BY - 14, hold) - lift * 170;
      if (lift > 0) {
        for (let j = 0; j < 9; j++) { const bx = BX - 180 + j * 44 + Math.sin(j * 2.1) * 14, by = BY - 8 + Math.cos(j * 1.7) * 14; out += qthread(tx + (j - 4) * 7, ty + 26, lerp(tx, bx, 0.5) + Math.sin(t * 2 + j) * 10, lerp(ty, by, 0.86), bx, by, 4 + (j % 3), Math.min(1, lift * 3)); }
        [[-34, 18, 20], [22, 30, 70], [-6, 46, 130]].forEach(([dx, dy, r]) => { out += g(beanG(0.8, r), { x: tx + dx, y: ty + dy }); });
      }
      if (t > c0 + 0.1) out += chopV(tx - 6, ty + 6);
      out += pop(text(0, 0, 'ぐるぐる', { size: 64, w: 900, fill: C.ochre }), t, c0 + 0.9, 220, 720, { end: c1 + 0.2 });
      out += pop(text(0, 0, 'ネバ〜', { size: 76, w: 900, fill: NT.nebaD, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c1 + 1.3, 230, 720, { end: c2 + 0.2 });
      out += pop(bigQ(170), t, cueF(2, 0.4), 220, 700);
      out += head('なっとうを まぜると…', t, c0 + 0.3, c1 - 0.1, NT.beanD, 48);
      out += head('しろい いとが のびて ネバネバ', t, c1 + 0.3, c2 - 0.1, NT.beanD, 44);
      out += head('どうして ネバネバ するの？', t, c2 + 0.2, 1e9, C.redUi, 46);
      return out;
    },
    // 2. つぶに納豆菌がたくさん → 大豆の栄養でどんどんふえる → 膜の道具でネバネバをつくって外に出す
    kin(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), e1 = cueE(1);
      let out = bgV();
      const aO = 1 - prog(t, c2 - 0.5, 0.4);
      if (aO > 0) {
        const BX = 270, BY = 740, RX = 690, RY = 1010, zT = cueF(0, 0.28);
        let a = pop(g(beanG(3.4, -6), {}), t, 0.2, BX, BY);
        a += pop(lab(0, 0, 'なっとうの つぶ', 1, { size: 40, col: NT.beanD }), t, 0.5, BX, 930);
        KPV.forEach(([x, y, r], i) => { const st = i < 8 ? c0 + 0.8 + i * 0.16 : c1 + 0.4 + (i - 8) / 32 * (e1 - c1 - 0.8); a += pop(g(kinG(t, { w: 40, h: 18, face: false }), { r }), t, st, BX + x, BY + y); });
        const zk = prog(t, zT, 0.4);
        a += g(`<path d="M ${BX + KPV[0][0] + 16} ${BY + KPV[0][1]} L ${RX - 190} ${RY - 80} M ${BX + KPV[0][0] + 16} ${BY + KPV[0][1]} L ${RX + 120} ${RY - 80}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="12 10" fill="none"/>`, { o: zk * 0.7 });
        const d = eio(prog(t, c1 + 0.8, 1.6)), kw = lerp(320, 250, d);
        [-1, 1].forEach(sd => { if (sd === 1 && d <= 0) return; a += pop(kinG(t, { w: kw, h: 132, seed: sd + 2 }), t, zT, RX + sd * d * 140, RY); });
        a += pop(lab(0, 0, 'なっとうきん', 1, { size: 56, col: NT.kinD }), t, zT + 0.1, RX, RY + 130);
        a += g(ctext(540, 1230, 'めに みえない ちいさな いきもの', { size: 40, w: 900 }), { o: win(t, cueF(0, 0.5), c1 - 0.1, 0.3) });
        const nO = win(t, c1 + 0.2, e1 + 0.3, 0.3);
        if (nO > 0) for (let i = 0; i < 7; i++) { const f = (t * 0.45 + i / 7) % 1; a += nutri(lerp(BX + 120, RX - 60, f), lerp(BY + 40, RY - 70, f) + Math.sin(f * 9 + i) * 22, i, nO * Math.min(1, f * 5, (1 - f) * 5)); }
        a += g(ctext(700, 760, 'えいよう', { size: 40, w: 900, fill: C.ochre }), { o: win(t, c1 + 0.6, e1 + 0.3, 0.3) });
        out += g(a, { o: aO });
        out += head('つぶに「なっとうきん」が たくさん', t, c0 + 0.3, c1 - 0.1, NT.kinD, 42);
        out += head('だいずの えいようで どんどん ふえる', t, c1 + 0.3, c2 - 0.6, C.ochre, 40);
      }
      const bO = prog(t, c2 - 0.2, 0.4);
      if (bO > 0) {
        const KX = 500, KY = 830, tT = cueF(2, 0.62);
        let b = '';
        const TP = [[760, 830, 1, 0, 230], [400, 700, 0, -1, 110], [600, 700, 0, -1, 110], [400, 960, 0, 1, 150], [600, 960, 0, 1, 150]];
        TP.forEach(([x, y, ux, uy, len], i) => { const k = prog(t, tT + i * 0.18, 1.8); if (k > 0) b += nthread(wavePts(x + ux * 20, y + uy * 20, x + ux * len, y + uy * len, 16, len / 110, t * 3 + i, 'free'), 12, eo(k)); });
        b += g(kinG(t, { w: 520, h: 260, mouth: t > tT ? 'open' : 'smile' }), { x: KX, y: KY });
        const mp = win(t, cueF(2, 0.14), cueF(2, 0.5), 0.3) * (0.55 + 0.45 * Math.sin(t * 7));
        if (mp > 0) b += `<rect x="${KX - 260}" y="${KY - 130}" width="520" height="260" rx="130" fill="none" stroke="${NT.sig}" stroke-width="14" opacity="${f1(mp)}"/>`;
        TP.forEach(([x, y], i) => { b += pop(toolG(1.15), t, cueF(2, 0.4) + i * 0.12, x, y); });
        b += tag(278, 750, 150, 610, 'まく', prog(t, cueF(2, 0.16), 0.3), { col: NT.kinD, size: 48 });
        b += tag(618, 682, 850, 610, 'どうぐ', prog(t, cueF(2, 0.44), 0.3), { col: NT.toolD, size: 48 });
        b += pop(lab(0, 0, 'ネバネバ', 1, { size: 50, col: NT.nebaD }), t, tT + 0.8, 870, 960);
        out += g(b, { o: bO });
        out += head('まくの どうぐで ネバネバを つくる', t, c2 + 0.2, tT - 0.1, NT.toolD, 42);
        out += head('ネバネバを そとに だす', t, tT + 0.1, 1e9, C.accent, 48);
      }
      return out;
    },
    // 3. ネバネバを大きくして見る → グルタミン酸がつながった長いくさり → ポリグルタミン酸 → からみ合ってネバネバ
    chain(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        let a = '';
        [[680, 0], [830, 1.4], [980, 2.6]].forEach(([y, ph], i) => { a += nthread(wavePts(-20, y, 1100, y + (i - 1) * 40, 30, 2, ph + t * 0.8), 22, eo(prog(t, 0.1 + i * 0.15, 0.7))); });
        const lz = eio(prog(t, c0 + 0.6, 1.8));
        a += pop(g(lensIcon(), { s: lerp(1.3, 2.4, lz) }), t, c0 + 0.5, lerp(330, 540, lz), 830);
        out += g(a, { o: aO });
        out += head('もっと おおきく して みると…', t, c0 + 0.3, c1 - 0.5, C.ochre, 44);
      }
      const bO = Math.min(prog(t, c1 - 0.1, 0.4), 1 - prog(t, c3 - 0.5, 0.4));
      if (bO > 0) {
        let b = '';
        const st = i => lerp(cueF(1, 0.08), cueF(1, 0.72), i / 20), n = CBV.filter((_, i) => t > st(i)).length;
        if (n > 1) b += pline(CBV.slice(0, n), 14, NT.nebaD);
        CBV.forEach(([x, y], i) => { b += pop(beadG(42), t, st(i), x, y + Math.sin(t * 2 + i * 0.6) * 5); });
        b += tag(CBV[2][0], CBV[2][1] - 44, 420, 590, 'グルタミンさん', win(t, cueF(1, 0.12), c2 - 0.1, 0.3), { col: NT.nebaD, size: 44 });
        if (t > c2) {
          const br = eo(prog(t, c2 + 0.2, 0.6));
          b += g(`<path d="M ${540 - 450 * br} 1070 L ${540 - 450 * br} 1100 L ${540 + 450 * br} 1100 L ${540 + 450 * br} 1070" fill="none" stroke="${C.accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: br });
          b += pop(badge('ポリグルタミンさん', { fill: C.accent, size: 58, pad: 46 }), t, c2 + 0.5, 540, 1180);
        }
        out += g(b, { o: bO });
        out += head('「グルタミンさん」が つながる', t, c1 + 0.2, cueF(1, 0.55) - 0.1, NT.nebaD, 44);
        out += head('いとのように ながい くさり', t, cueF(1, 0.55) + 0.1, c2 - 0.1, C.accent, 46);
        out += head('ながい くさりの なまえは…', t, c2 + 0.1, c3 - 0.5, C.accent, 46);
      }
      const cO = prog(t, c3 - 0.2, 0.4);
      if (cO > 0) {
        let c = `<rect x="50" y="550" width="980" height="660" rx="60" fill="#f6ecd2" opacity="0.7"/>`;
        TGV.forEach((pts, j) => { c += nthread(pts.map(([x, y], i) => [x, y + Math.sin(t * 1.6 + j + i * 0.2) * 4]), 12, eo(prog(t, c3 + 0.1 + j * 0.25, 1.4))); });
        out += g(c, { o: cO });
        out += head('からみあって ネバネバに', t, c3 + 0.2, 1e9, NT.beanD, 48);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV('#f8e7c6');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('なっとうきんが', 88, NT.kinD), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ながい くさりを だすから！', 68, C.ink), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += nthread(wavePts(560, 1100, 900, 1100, 22, 2, t * 2, 'free'), 12, prog(t, 1.1, 0.5));
    out += pop(kinG(t, { w: 300, h: 140 }), t, 0.9, 420, 1100);
    return out;
  },
};
})();
