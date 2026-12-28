// おふろの こえ ショート：縦の画面（1080×1920）用に描いた場面。道具（おふろ・ふとんの へや・おとの わ・おとの のこりかた・おんぷ・コンクリート）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;

window.SHORT = {
  words: ['響きます', '響きません', 'よく響く', '空気のふるえ', 'はね返って', 'かたい面', 'ほとんど吸いません', '0.1秒より早く', 'まざって', '1つの音', '残響'],
  capMax: 11,
  override: {
    // 1. お風呂で歌うとワーンとのびる → ふとんの部屋ではあまり響かない → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const RX = 140, RY = 530, RW = 800, RH = 600;
      const aO = 1 - prog(t, c1 - 0.3, 0.4);
      if (aO > 0) {
        let a = bathRoom('vhb', RX, RY, RW, RH);
        a += `<g clip-path="url(#vhb)">` + rings(360, 950, t, { maxR: 560, a0: -70, a1: 50, n: 5 }) + rings(RX + RW - 4, 800, t + 0.5, { col: VB.back, maxR: 400, a0: 120, a1: 230, n: 3 }) + `</g>`;
        a += note(330, 730, 1) + note(450, 690 + Math.sin(t * 3) * 8, 0.8);
        a += kidShow('S', t, 300, 1110, { s: 0.45, start: 0.2, n: 0, mouth: 'open', bubble: false });
        const e1 = prog(t, c0 + 0.6, 3.6);
        if (e1 > 0) a += envelope(280, 1200, 520, 60, 1.6, e1);
        out += g(a, { o: aO });
        out += head('「ワーン」と のびて よく ひびく', t, c0 + 0.8, c1 - 0.2, VB.voiceD, 44);
      }
      const bO = win(t, c1 - 0.1, c2 - 0.2, 0.4);
      if (bO > 0) {
        let b = futonRoom('vhf', RX, RY, RW, RH);
        b += `<g clip-path="url(#vhf)">` + rings(360, 950, t, { maxR: 230, a0: -70, a1: 50, n: 3 }) + `</g>` + note(330, 730, 1);
        b += kidShow('S', t, 300, 1110, { s: 0.45, start: c1, n: 1, mouth: 'open', bubble: false });
        const e2 = prog(t, c1 + 0.6, 3.0);
        if (e2 > 0) b += envelope(280, 1200, 520, 60, 9, e2);
        out += g(b, { o: bO });
        out += head('ふとんの へやでは ひびかない', t, c1 + 0.3, c2 - 0.2, VB.woodD, 44);
      }
      const cO = prog(t, c2 - 0.1, 0.4);
      if (cO > 0) {
        let c = bathRoom('vhb2', 40, 600, 470, 420) + futonRoom('vhf2', 570, 600, 470, 420);
        c += `<g clip-path="url(#vhb2)">` + rings(150, 860, t, { maxR: 380, a0: -70, a1: 50, n: 4, w: 7 }) + `</g>`;
        c += `<g clip-path="url(#vhf2)">` + rings(680, 860, t, { maxR: 150, a0: -70, a1: 50, n: 2, w: 7 }) + `</g>`;
        c += lab(275, 1080, 'おふろ', 1, { size: 44, col: C.blueUi }) + lab(805, 1080, 'ふとんの へや', 1, { size: 44, col: VB.woodD });
        c += envelope(75, 1190, 400, 50, 1.6, prog(t, c2 + 0.3, 2.5)) + envelope(605, 1190, 400, 50, 9, prog(t, c2 + 0.3, 2.5));
        out += g(c, { o: cO });
        out += head('おなじ こえなのに、どうして？', t, c2 + 0.2, 1e9, C.redUi, 46);
        out += pop(bigQ(170), t, cueF(2, 0.4), 540, 800);
      }
      return out;
    },
    // 2. 声は空気のふるえ。まわりに広がる → 壁・床・天井にあたって、はね返ってもどる
    bounce(t) {
      const c0 = cue(0), c1 = cue(1), M = [384, 963];
      const RX = 90, RY = 530, RW = 900, RH = 680;
      let out = bgV() + bathRoom('vbn', RX, RY, RW, RH);
      out += g(`<g clip-path="url(#vbn)">` + rings(M[0], M[1], t, { maxR: 620, n: 5, period: 2.2 }) + `</g>`, { o: win(t, c0 + 0.2, c1 + 0.4, 0.4) });
      out += head('こえ ＝ くうきの ふるえ', t, c0 + 0.3, cueF(0, 0.5), VB.voiceD, 50);
      out += head('まわりに ひろがって すすむ', t, cueF(0, 0.5) + 0.1, c1 - 0.1, VB.voiceD, 46);
      const R = [[[RX + RW - 8, 800], 'かべ', [850, 700]], [[600, RY + 8], 'てんじょう', [760, 610]], [[720, 1140], 'ゆか', [860, 1040]], [[RX + 8, 760], 'かべ', [230, 660]]];
      const step = Math.min(0.9, (cueE(1) - c1 - 1.6) / 4);
      R.forEach(([Wp, name, L], i) => {
        const st = c1 + 0.3 + i * step, k1 = prog(t, st, 0.6), k2 = prog(t, st + 0.6, 0.7);
        if (k1 <= 0) return;
        const E = [M[0] + (Wp[0] - M[0]) * 0.14 + (i % 2 ? 26 : -26), M[1] + (Wp[1] - M[1]) * 0.14 + 30];
        out += k2 < 1 ? `<line x1="${M[0]}" y1="${M[1]}" x2="${f1(lerp(M[0], Wp[0], k1))}" y2="${f1(lerp(M[1], Wp[1], k1))}" stroke="${VB.voice}" stroke-width="12" stroke-linecap="round" opacity="${f1(1 - k2 * 0.6)}"/>` : `<line x1="${M[0]}" y1="${M[1]}" x2="${Wp[0]}" y2="${Wp[1]}" stroke="${VB.voice}" stroke-width="12" stroke-linecap="round" opacity="0.4"/>`;
        out += ray(Wp, E, k2, VB.back, 12);
        const fl = win(t, st + 0.5, st + 1.0, 0.2);
        if (fl > 0) out += `<circle cx="${Wp[0]}" cy="${Wp[1]}" r="${f1(20 + 40 * prog(t, st + 0.5, 0.5))}" fill="none" stroke="${VB.back}" stroke-width="8" opacity="${f1(fl)}"/>`;
        out += lab(L[0], L[1], name, prog(t, st + 0.5, 0.3), { size: 40, col: C.blueUi });
      });
      out += head('かべや ゆかに あたると…', t, c1 + 0.2, cueF(1, 0.55), C.blueUi, 46);
      out += head('はねかえって もどって くる', t, cueF(1, 0.55) + 0.1, 1e9, VB.back, 46);
      out += kidShow('S', t, 360, 1150, { s: 0.55, start: 0.2, n: 0, mouth: 'open', bubble: false });
      return out;
    },
    // 3. お風呂はかたい面でいっぱい → かたい物は音をほとんど吸わない（はね返す）
    hard(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.3, 0.4);
      if (aO > 0) {
        const RX = 90, RY = 530, RW = 900, RH = 680;
        let a = bathRoom('vhd', RX, RY, RW, RH);
        a += tag(330, 760, 250, 660, 'かべ', prog(t, c0 + 0.5, 0.3), { size: 46, col: C.blueUi });
        a += tag(600, RY + 10, 640, 620, 'てんじょう', prog(t, c0 + 0.9, 0.3), { size: 46, col: C.blueUi });
        a += tag(300, 1150, 240, 1040, 'ゆか', prog(t, c0 + 1.3, 0.3), { size: 46, col: C.blueUi });
        a += tag(800, 1020, 800, 860, 'よくそう', prog(t, c0 + 1.7, 0.3), { size: 46, col: C.blueUi });
        out += g(a, { o: aO });
        out += head('かたい めんで いっぱい', t, c0 + 0.4, c1 - 0.2, C.blueUi, 50);
      }
      const bO = prog(t, c1 - 0.1, 0.4);
      if (bO > 0) {
        // コンクリートの かべに こえが あたって、はねかえる
        const WX = 780, P = [150, 640], H = [WX, 850], Q = [150, 1060];
        let b = `<rect x="${WX}" y="540" width="240" height="680" rx="14" fill="#aab2b8" stroke="#7f8a92" stroke-width="6"/>`;
        [[40, 80], [140, 150], [70, 260], [150, 380], [50, 470], [120, 580], [60, 630], [160, 60]].forEach(([x, y]) => { b += `<circle cx="${WX + x}" cy="${540 + y}" r="7" fill="#8a949b"/>`; });
        b += lab(WX + 120, 600, 'コンクリート', 1, { size: 28, col: '#5f6a72' });
        const per = 2.4, f = mod(t - c1 - 0.3, per), k1 = prog(f, 0, 0.7), k2 = prog(f, 0.7, 0.8);
        if (t > c1 + 0.3) {
          b += k2 < 1 ? `<line x1="${P[0]}" y1="${P[1]}" x2="${f1(lerp(P[0], H[0], k1))}" y2="${f1(lerp(P[1], H[1], k1))}" stroke="${VB.voice}" stroke-width="16" stroke-linecap="round" opacity="${f1(1 - k2 * 0.6)}"/>` : `<line x1="${P[0]}" y1="${P[1]}" x2="${H[0]}" y2="${H[1]}" stroke="${VB.voice}" stroke-width="16" stroke-linecap="round" opacity="0.4"/>`;
          b += ray(H, Q, k2, VB.back, 16);
          const fl = win(f, 0.6, 1.1, 0.2);
          if (fl > 0) b += `<circle cx="${H[0]}" cy="${H[1]}" r="${f1(24 + 50 * prog(f, 0.6, 0.5))}" fill="none" stroke="${VB.back}" stroke-width="9" opacity="${f1(fl)}"/>`;
        }
        b += lab(330, 600, 'こえ', prog(t, c1 + 0.5, 0.3), { size: 44, col: VB.voiceD });
        b += lab(380, 1130, 'はねかえった こえ', prog(t, c1 + 1.6, 0.3), { size: 44, col: VB.back });
        b += note(210, 760, 1.1) ;
        out += g(b, { o: bO });
        out += head('かたい ものは おとを すわない', t, c1 + 0.3, 1e9, C.blueUi, 44);
      }
      return out;
    },
    // 4. はね返った声が0.1秒より早くもどると、もとの声とまざって、長くのびた1つの音に → 残響
    mix(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const X0 = 130, X1 = 700, XE = 1010, AY = 1040;
      const bk = eo(prog(t, cueF(0, 0.13), 0.8));
      out += `<rect x="${X0}" y="570" width="${f1((X1 - X0) * bk)}" height="440" rx="18" fill="#fde7ec"/>`;
      out += g(`<line x1="${X0 - 40}" y1="${AY}" x2="${XE}" y2="${AY}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M ${XE - 20} ${AY - 14} L ${XE} ${AY} L ${XE - 20} ${AY + 14}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<line x1="${X0}" y1="${AY - 16}" x2="${X0}" y2="${AY + 16}" stroke="${C.ink}" stroke-width="6"/><line x1="${X1}" y1="${AY - 16}" x2="${X1}" y2="${AY + 16}" stroke="${C.ink}" stroke-width="6"/>` +
        ctext(X0, AY + 52, '0', { size: 40, w: 900 }) + ctext(X1, AY + 52, '0.1びょう', { size: 40, w: 900 }) + ctext(XE - 50, AY + 52, 'じかん', { size: 34, w: 700, fill: C.muted }), { o: prog(t, 0.3, 0.4) });
      const mS = cueF(0, 0.52), mg = eio(prog(t, mS, 1.0)), bkk = eo(prog(t, c0 + 0.5, 1.4));
      const y1 = lerp(680, 790, mg), y2 = lerp(880, 790, mg), bx = lerp(1100, X0 + 250, bkk);
      out += g(`<rect x="${X0}" y="${f1(y1 - 44)}" width="260" height="88" rx="18" fill="${VB.voice}"/>` + g(ctext(X0 + 130, y1 + 2, 'もとの こえ', { size: 38, w: 900, fill: '#fff' }), { o: 1 - mg }), { o: prog(t, 0.3, 0.4) });
      if (bkk > 0) out += `<clipPath id="vmxc"><rect x="0" y="560" width="${W}" height="460"/></clipPath><g clip-path="url(#vmxc)">` + g(`<rect x="${f1(bx)}" y="${f1(y2 - 44)}" width="360" height="88" rx="18" fill="${VB.back}"/>` + g(ctext(bx + 180, y2 + 2, 'はねかえった こえ', { size: 36, w: 900, fill: '#fff' }), { o: 1 - mg }), { o: Math.min(1, bkk * 3) }) + `</g>`;
      out += lab(X0 + 305, 930, 'ながく のびた 1つの おと', prog(t, mS + 0.9, 0.3), { size: 42, col: C.ink });
      out += head('はねかえった こえが…', t, c0 + 0.2, cueF(0, 0.13), VB.back, 46);
      out += head('0.1びょうより はやく もどると', t, cueF(0, 0.13) + 0.1, mS - 0.1, C.redUi, 44);
      out += head('もとの こえと まざる', t, mS, c1 - 0.1, VB.voiceD, 48);
      out += head('これが「ざんきょう」', t, c1 + 0.1, 1e9, VB.back, 50);
      out += pop(badge('ざんきょう', { fill: VB.back, size: 72, pad: 56 }), t, c1 + 0.3, 540, 1190);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('はねかえった こえが', 82, VB.back), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('もとの こえと まざる！', 80, VB.voiceD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(rings(0, 0, t, { maxR: 130, n: 3, minR: 20 }) + note(-14, 20, 1.2), t, 0.9, 540, 1100);
    return out;
  },
};
})();
