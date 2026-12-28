// 犬の色 ショート：縦の画面（1080×1920）用に描いた場面。道具（犬・ボール・しばふ・すいたい・目・見え方のフィルター）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const vsky = () => `<rect width="${W}" height="1920" fill="${DC.sky}"/>` + cloud(820, 600, 0.8) + cloud(220, 680, 0.55);

window.SHORT = {
  words: ['白黒', 'どんな色', '色を感じる', '錐体', '3種類', '紫の光', '黄緑の光', 'まちがい', '色を見ています', '赤いボール', 'よく目立ちます', '想像', 'にた色', '目立ちません'],
  capMax: 11,
  override: {
    // 1. 公園で犬がボールを追いかける →「犬の目には世界が白黒」と聞いたことは？ → どんな色が見えている？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const GY = 860, T = 4.6, q = ((t - 0.2) % T + T) % T / T, bx = lerp(100, 1700, q), dx = bx - 400;
      const park = lawn(GY, 0, W, 1920) + g(ball(40, DC.ball, bx * 1.7), { x: bx, y: 1060 }) + g(dogPic(t, { walk: 1, run: 1, pant: 0.6 }), { x: dx, y: 1110, s: 0.95 });
      let out = FILT + vsky() + park;
      const gO = win(t, cueF(1, 0.25), 1e9, 0.6);
      out += asGray(vsky() + park, gO);
      out += head('こうえんで ボールを おいかける', t, c0 + 0.3, c1 - 0.2, C.accent, 44);
      out += head('せかいが しろくろに みえる？', t, c1 + 0.2, c2 - 0.2, C.muted, 46);
      out += g(text(0, 0, 'しろくろ？', { size: 120, w: 900, fill: C.ink, extra: outl }), { x: 540, y: 680, o: win(t, cueF(1, 0.45), c2 + 0.3, 0.3), s: lerp(0.9, 1, eo(prog(t, cueF(1, 0.45), 0.4))) });
      out += head('いぬには どんな いろが みえる？', t, c2 + 0.2, 1e9, DC.vioD, 44);
      out += qMark(540, 690, t, prog(t, c2 + 0.5, 0.3), 180);
      return out;
    },
    // 2. 目の奥に色を感じる小さな細胞 → 錐体 → 人は赤・緑・青の3種類 → 犬は紫と黄緑の2種類
    cones(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, c2 - 0.5, 0.4);
      if (aO > 0) {
        const EX = 250, EY = 640, ZX = 620, ZY = 960, ZR = 260;
        let a = g(eyeIcon(1.3), { x: EX, y: EY }) + ctext(EX, EY + 150, 'め', { size: 50, w: 900, fill: C.muted });
        const zO = prog(t, cueF(0, 0.3), 0.5);
        if (zO > 0) {
          let cells = `<rect x="-300" y="-300" width="600" height="600" fill="#fbe9dc"/><rect x="-300" y="150" width="600" height="150" fill="#e9b9a0"/>`;
          for (let i = 0; i < 7; i++) { const x = -240 + i * 80, lit = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3); cells += g(coneCell(DC.cell, lit * 0.8, t), { x, y: 60 + Math.sin(t * 2 + i) * 4, s: 1.25 }); }
          a += g(`<circle cx="${EX + 40}" cy="${EY}" r="44" fill="none" stroke="${C.blueUi}" stroke-width="6"/><line x1="${EX + 70}" y1="${EY + 30}" x2="${ZX - 170}" y2="${ZY - 190}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/>` +
            g(`<clipPath id="cnzv"><circle r="${ZR - 6}"/></clipPath><circle r="${ZR}" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#cnzv)">${cells}</g>`, { x: ZX, y: ZY, s: lerp(0.85, 1, eo(zO)) }), { o: zO });
          a += g(ctext(ZX + 150, ZY - 290, 'めの おく', { size: 40, w: 900, fill: C.redUi }), { o: zO });
        }
        out += g(a, { o: aO });
        out += head('いろを かんじる ちいさな さいぼう', t, c0 + 0.4, c1 - 0.2, C.ink, 42);
        out += pop(badge('すいたい', { fill: C.blueUi, size: 64, pad: 50 }), t, c1 + 0.2, 540, 450, { end: c2 - 0.3 });
      }
      const bO = prog(t, c2 - 0.3, 0.4);
      if (bO > 0) {
        const HY = 700, DY = 1070;
        let b = pop(card(940, 330) + ctext(-330, -100, 'ひと', { size: 50, w: 900, fill: C.blueUi }) + g(eyeIcon(0.6), { x: -330, y: 10 }), t, c2, 540, HY);
        [[DC.hr, 'あか'], [DC.hg, 'みどり'], [DC.hb, 'あお']].forEach(([c, lab], i) => {
          b += pop(coneCell(c, 0.5 + 0.5 * Math.sin(t * 4 + i * 2)) + ctext(0, 118, lab, { size: 32, w: 900, fill: c }), t, cueF(2, 0.3) + i * 0.6, 370 + i * 140, HY - 30);
        });
        b += pop(ctext(0, 0, '3しゅるい', { size: 44, w: 900, fill: C.blueUi }), t, cueF(2, 0.8), 850, HY);
        b += pop(card(940, 330) + ctext(-330, -110, 'いぬ', { size: 50, w: 900, fill: DG.dogD }) + g(dogFace(t), { x: -330, y: 20, s: 0.36 }), t, c3 + 0.1, 540, DY);
        [[DC.vio, 'むらさき'], [DC.yg, 'きみどり']].forEach(([c, lab], i) => {
          b += pop(coneCell(c, 0.5 + 0.5 * Math.sin(t * 4 + i * 2)) + ctext(0, 118, lab, { size: 32, w: 900, fill: mix(c, '#000000', 0.25) }), t, cueF(3, 0.25) + i * 0.7, 420 + i * 160, DY - 30);
        });
        b += pop(ctext(0, 0, '2しゅるい', { size: 44, w: 900, fill: DG.dogD }), t, cueF(3, 0.1), 850, DY);
        out += g(b, { o: bO });
        out += head('ひとの すいたいは 3しゅるい', t, c2 + 0.2, c3 - 0.2, C.blueUi, 46);
        out += head('いぬは むらさきと きみどりの 2しゅるい', t, c3 + 0.2, 1e9, DC.vioD, 40);
      }
      return out;
    },
    // 3. 「犬の世界は白黒」は、まちがい。犬も色を見ている
    two(t) {
      const c0 = cue(0);
      let out = FILT + `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const park = `<clipPath id="twcv"><rect x="-420" y="-210" width="840" height="420" rx="24"/></clipPath><g clip-path="url(#twcv)"><rect x="-420" y="-210" width="840" height="420" fill="${DC.sky}"/>${lawn(60, -420, 840, 210)}` + g(ball(30, DC.ball), { x: 250, y: 150 }) + g(dogPic(t, { wag: 1 }), { x: -90, y: 180, s: 0.85 }) + `</g>`;
      const half = cueF(0, 0.5), xO = prog(t, cueF(0, 0.3), 0.3), cO = prog(t, half, 0.5);
      out += g(card(900, 520) + g(asGray(park, 1 - cO) + (cO > 0 ? g(park, { o: cO }) : ''), { y: 10 }) + g(cross(0, 10, 2.4), { o: xO * (1 - cO), s: lerp(1.3, 1, eo(xO)) }), { x: 540, y: 760, o: prog(t, 0.1, 0.4) });
      out += g(ctext(540, 1060, 'しろくろでは ない', { size: 52, w: 900, fill: C.red }), { o: win(t, cueF(0, 0.3), half, 0.3) });
      out += head('「しろくろ」は まちがい', t, c0 + 0.3, half, C.red, 52);
      out += head('いぬも いろを みて いる', t, half + 0.1, 1e9, DC.vioD, 52);
      out += pop(g(dogFace(t, { tongue: 0.6 }), { s: 0.5 }), t, half + 0.3, 540, 1140);
      return out;
    },
    // 4. 芝生の上に赤いボール。人にはよく目立つ → 犬の見え方を想像 → 赤と緑がにた色で、ボールが目立たない
    redgreen(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const GY = 720, BX = 800, BY = 960;
      const ground = lawn(GY, 0, W, 1920) + g(ball(56, DC.ball), { x: BX, y: BY });
      let out = FILT + vsky() + ground;
      const w0 = cueF(1, 0.35), wk = eio(prog(t, w0, 1.6)), wx = wk * 1120 - 20;
      if (wk > 0) {
        out += `<clipPath id="rgwv"><rect x="0" y="${GY - 60}" width="${F1(wx)}" height="${1920 - GY + 60}"/></clipPath><g clip-path="url(#rgwv)">${asDog(ground)}</g>`;
        if (wk < 1) out += `<rect x="${F1(wx - 5)}" y="${GY - 60}" width="10" height="${1920 - GY + 60}" fill="#fff" opacity="0.9"/>`;
      }
      const hi = win(t, cueF(0, 0.55), w0 - 0.1, 0.3);
      if (hi > 0) {
        const p = 1 + 0.06 * Math.sin(t * 7);
        out += g(`<circle r="${F1(90 * p)}" fill="none" stroke="${C.yellow}" stroke-width="9"/>` + Array.from({ length: 8 }, (_, i) => `<line x1="${F1(Math.cos(i * 0.785) * 110)}" y1="${F1(Math.sin(i * 0.785) * 110)}" x2="${F1(Math.cos(i * 0.785) * 138)}" y2="${F1(Math.sin(i * 0.785) * 138)}" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round"/>`).join(''), { x: BX, y: BY, o: hi });
        out += g(text(0, 0, 'めだつ！', { size: 64, w: 900, fill: C.red, extra: outl }), { x: BX, y: BY - 170, o: hi });
      }
      out += g(text(0, 0, 'めだたない…', { size: 60, w: 900, fill: C.ink, extra: outl }), { x: BX - 50, y: BY - 170, o: prog(t, cueF(2, 0.5), 0.3) });
      out += g(dogPic(t, { wag: wk < 1 ? 1 : 0.3 }), { x: 280, y: 1200, s: 0.95 });
      out += qMark(500, 860, t, prog(t, cueF(2, 0.3), 0.3), 120);
      out += head('ひとの みえかた', t, c0 + 0.3, w0 + 0.5, C.blueUi, 50);
      out += head('いぬの みえかた（そうぞうの え）', t, w0 + 0.6, c2 - 0.2, DG.dogD, 44);
      out += head('あかと みどりが にた いろに', t, c2 + 0.2, 1e9, DG.dogD, 46);
      return out;
    },
  },
  outro(t) {
    let out = FILT + vsky() + lawn(1000, 0, W, 1920);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('いろは みえるけど', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('あかと みどりが にがて', 74, DC.vioD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(dogPic(t, { wag: 1 }), { s: 0.6 }), t, 0.9, 500, 1200);
    return out;
  },
};
})();
