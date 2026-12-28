// バター ショート：縦の画面（1080×1920）用に描いた場面。道具（いれもの・あぶらの つぶ・まく・だいず など）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = BT.room) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const counterV = (y) => `<rect y="${y}" width="${W}" height="${1920 - y}" fill="${BT.counter}"/><rect y="${y}" width="${W}" height="12" fill="${BT.counterDk}" opacity="0.6"/>`;
const ZX = 540, ZY = 840, ZR = 310;

window.SHORT = {
  words: ['生クリーム', 'しゃかしゃか', '黄色っぽいかたまり', 'バター', 'あぶらの粒', '膜', 'くっつきません', 'やぶれます', 'のり', 'つながって', '大豆', 'バターミルク'],
  capMax: 11,
  override: {
    // 1. 白い生クリームを しゃかしゃか ふる → 黄色っぽい かたまり → 「バターだ！」 → どうして バターに？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV() + counterV(1160);
      const JX = 400, JY = 1150;
      const sh = Math.min(prog(t, mid(0, 0.45), 0.5), 1 - prog(t, mid(1, 0.6), 1.2));
      const ph = t * 19, dy = Math.sin(ph) * 30 * sh - 60 * eio(Math.min(prog(t, mid(0, 0.3), 0.6), 1 - prog(t, mid(1, 0.75), 1.0))), rot = Math.cos(ph) * 7 * sh;
      const kb = prog(t, mid(1, 0.25), 1.4);
      const inner = kb <= 0 ? creamIn(0.5, 16 * sh, ph) : kb >= 1 ? butterIn(1, t) : creamIn(0.5, 16 * sh, ph) + g(butterIn(lerp(0.2, 1, kb), t), { o: kb });
      const hO = Math.min(prog(t, mid(0, 0.25), 0.4), 1 - prog(t, mid(1, 0.8), 0.6));
      out += g(jarG('jh', inner) + g(holdHand(1) + holdHand(-1), { o: hO }), { x: JX, y: JY + dy, r: rot, s: 1.4 });
      out += shakeTxt(820, 620, 'しゃか', win(t, mid(0, 0.5), c1 + 0.8, 0.25) * (0.6 + 0.4 * Math.sin(t * 9)), 10, C.ochre, 76);
      out += shakeTxt(150, 640, 'しゃか', win(t, mid(0, 0.62), c1 + 0.8, 0.25) * (0.6 + 0.4 * Math.cos(t * 9)), -10, C.ochre, 76);
      out += kidShow('S', t, 850, 1170, { s: 0.8, start: c2 - 1.0, n: 0, side: 'left', look: [-6, -2] });
      [[700, 640, 120, 10], [190, 560, 110, -12], [880, 760, 90, 8]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${BT.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c3 + 0.4 + i * 0.4, 0.3) });
      });
      out += head('なまクリームを しゃかしゃか', t, c0 + 0.3, c1 - 0.1, C.accent, 48);
      out += head('きいろっぽい かたまりが！', t, c1 + 0.2, c3 - 0.1, BT.butterDk, 48);
      out += head('どうして バターに なるの？', t, c3 + 0.1, 1e9, C.redUi, 48);
      return out;
    },
    // 2. うんと大きくすると あぶらの粒 → 粒は うすい膜で つつまれている → 膜のおかげで すぐには くっつかない
    tsubu(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const zk = eo(prog(t, c0 + 0.3, 0.8));
      let inner = '';
      const bp = Math.abs(Math.sin(Math.max(0, t - c2 - 0.6) * 2.4)) * 30 * prog(t, c2 + 0.6, 0.3);
      GP.forEach((p, i) => { let [x, y] = drift(i, t); if (i === 5) x += bp; if (i === 6) x -= bp; const k = back(prog(t, mid(0, 0.35) + i * 0.08, 0.4)); inner += glob(x, y, GRr(i) * Math.max(k, 0.001), prog(t, mid(0, 0.35) + i * 0.08, 0.3)); });
      if (bp > 26) inner += `<path d="M -55 -130 L -55 -160 M -80 -122 L -96 -146 M -30 -122 L -14 -146" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`;
      out += g(zoomView('zs', 0, 0, ZR, inner), { o: zk, x: ZX, y: ZY, s: lerp(0.6, 1, zk) });
      out += tag(ZX + GP[12][0], ZY + GP[12][1], 800, 1215, 'あぶらの つぶ', win(t, mid(0, 0.55), c1 - 0.2, 0.3), { col: BT.butterDk, size: 46 });
      // まくの アップ
      const mO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
      if (mO > 0) out += g(card(560, 520) + g(bigGlob(150), { y: -30 }) + g(`<circle r="150" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 12" opacity="${(0.5 + 0.5 * Math.sin(t * 5)).toFixed(2)}"/>`, { y: -30, s: 1.12 }) + ctext(0, 200, 'うすい まく', { size: 52, w: 900, fill: BT.mem }), { x: ZX, y: ZY, o: mO });
      out += pop(card(560, 110) + g(glob(-60, 0, 34) + glob(30, 0, 34) + `<path d="M -22 -12 L -14 0 L -22 12 M -6 -12 L -14 0" stroke="${C.red}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { x: -150 }) + text(-60, 2, 'まくが まもる', { size: 42, w: 900, anchor: 'start', fill: BT.mem }), t, mid(2, 0.55), 540, 1215);
      out += head('うんと おおきく して みると', t, c0 + 0.3, mid(0, 0.5), C.muted, 46);
      out += head('ちいさな あぶらの つぶが いっぱい', t, mid(0, 0.5) + 0.1, c1 - 0.1, BT.butterDk, 44);
      out += head('つぶは うすい まくで つつまれて いる', t, c1 + 0.2, c2 - 0.1, BT.mem, 42);
      out += head('ぶつかっても すぐには くっつかない', t, c2 + 0.2, 1e9, C.accent, 42);
      return out;
    },
    // 3. そのうちに 膜が きずついて やぶれる → 出た あぶらが のりに なって、粒どうしが つながる
    break(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      // まくが やぶれる アップ
      const swap = mid(1, 0.45);
      const cO = Math.min(prog(t, 0.1, 0.3), 1 - prog(t, swap, 0.4));
      if (cO > 0) {
        const ck = eio(prog(t, mid(0, 0.35), 1.6)), lk = eio(prog(t, c1 + 0.2, 1.6));
        out += g(card(640, 620) + g(bigGlob(170, { crack: ck, leak: lk }), { x: -60, y: -40 }) +
          g(ctext(0, 240, 'まくが やぶれる', { size: 52, w: 900, fill: BT.mem }), { o: prog(t, mid(0, 0.4), 0.3) * (1 - prog(t, c1, 0.3)) }) +
          g(ctext(0, 240, 'あぶらが「のり」に', { size: 50, w: 900, fill: BT.butterDk }), { o: prog(t, c1 + 0.3, 0.3) }), { x: ZX, y: 840, o: cO });
      }
      // つぶが つながって いく
      const zO = prog(t, swap, 0.4);
      if (zO > 0) {
        const jk = eio(prog(t, swap + 0.2, 2.6));
        const P = GP.map((p, i) => { const [x0, y0] = drift(i, t, 1 - jk); return [lerp(x0, CL[i][0] * 1.5, jk), lerp(y0, CL[i][1] * 1.5 + 20, jk)]; });
        let inner = '';
        if (jk > 0) for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 130) inner += `<line x1="${P[i][0].toFixed(1)}" y1="${P[i][1].toFixed(1)}" x2="${P[j][0].toFixed(1)}" y2="${P[j][1].toFixed(1)}" stroke="${mix(BT.fat, BT.butter, jk * 0.5)}" stroke-width="${(66 * clamp((130 - d) / 30)).toFixed(1)}" stroke-linecap="round"/>`; }
        P.forEach(([x, y], i) => { inner += glob(x, y, lerp(30, 40, jk), 1 - jk * 0.45, 0.6, mix(BT.fat, BT.butter, jk * 0.5)); });
        out += g(zoomView('zb', ZX, ZY, ZR, inner), { o: zO });
      }
      out += head('ふって いる うちに…', t, c0 + 0.2, mid(0, 0.35), C.muted, 46);
      out += head('つぶの まくが やぶれる', t, mid(0, 0.35) + 0.1, c1 - 0.1, BT.mem, 48);
      out += head('でた あぶらが「のり」に なる', t, c1 + 0.2, swap, BT.butterDk, 44);
      out += head('つぶどうしが つながって いく', t, swap + 0.1, 1e9, BT.butterDk, 44);
      return out;
    },
    // 4. 大豆くらいの かたまりに → これが バター → のこった 白い液は バターミルク
    clump(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV() + counterV(1160);
      const JX = 330, JY = 1150, S = 1.5;
      const k = eio(prog(t, c0 + 0.3, 2.8));
      out += g(jarG('jc', butterIn(k, t)), { x: JX, y: JY, s: S });
      out += pop(card(440, 330) + g(soy(1.1), { x: -100, y: -50 }) + `<circle cx="100" cy="-50" r="50" fill="${BT.butterDk}"/><circle cx="100" cy="-50" r="44" fill="${BT.butter}"/><circle cx="86" cy="-66" r="10" fill="#fff" opacity="0.6"/>` +
        ctext(-100, 40, 'だいず', { size: 36, w: 900 }) + ctext(100, 40, 'かたまり', { size: 36, w: 900, fill: BT.butterDk }) + ctext(0, 110, 'おなじ くらい', { size: 36, w: 900, fill: C.muted }), t, mid(0, 0.4), 820, 760, { end: c1 - 0.2 });
      out += tag(JX + 20, JY - 100 * S, 830, 640, 'バター', prog(t, c1 + 0.2, 0.3), { col: BT.butterDk, size: 62 });
      out += tag(JX + 80 * S, JY - 30 * S, 820, 880, 'バターミルク', prog(t, mid(2, 0.5), 0.3), { col: C.blueUi, size: 50 });
      out += head('だいずくらいの かたまりに', t, c0 + 0.2, c1 - 0.1, BT.butterDk, 48);
      out += head('これが バター！', t, c1 + 0.1, c2 - 0.1, BT.butterDk, 56);
      out += head('のこった しろい えきは バターミルク', t, c2 + 0.2, 1e9, C.blueUi, 42);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fbf1d8');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('あぶらの つぶが', 88, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('くっつくから！', 96, BT.butterDk), { x: 540, y: 765, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(jarG('jo', butterIn(1, t)), { s: 0.75 }), t, 0.9, 540, 1240);
    return out;
  },
};
})();
