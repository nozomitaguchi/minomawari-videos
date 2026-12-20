// いちご ショート：縦の画面（1080×1920）用に描いた場面。道具（いちご・つぶ・つぶの断面・ルーペ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const fr = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;

window.SHORT = {
  words: ['つぶつぶ', '種', '割って', '本当の「実」', '何百もの実', 'かたい皮', '芽の赤ちゃん'],
  capMax: 11,
  override: {
    // 1. いちごの外がわに小さなつぶつぶ。種のようにも見える。一粒だけ割ってみたら、中には何がある？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${SB.pink}"/><rect y="1010" width="${W}" height="910" fill="${SB.table}"/><rect y="1010" width="${W}" height="12" fill="${SB.tableD}" opacity="0.5"/>`;
      const mv = eio(prog(t, cue(2) - 0.2, 0.8));
      const CX = lerp(540, 330, mv), CY = lerp(720, 860, mv), S = lerp(260, 180, mv);
      out += `<ellipse cx="${CX}" cy="${CY + S * 1.05}" rx="${S * 0.7}" ry="${S * 0.1}" fill="#000" opacity="0.1"/>`;
      const tw0 = prog(t, fr(0, 0.4), 0.5) * (1 - prog(t, cue(2) - 0.2, 0.4));
      out += pop(berry(S, { hi: i => tw0 * (0.5 + 0.5 * Math.sin(t * 6 - i * 0.9)) }), t, 0.3, CX, CY + Math.sin(t * 1.8) * 4);
      out += tag(CX - 0.42 * S, CY - 0.3 * S, 300, 450, 'つぶつぶ', prog(t, fr(0, 0.45), 0.3) * (1 - prog(t, cue(2) - 0.3, 0.3)), { col: SB.achD, size: 48 });
      const [hx, hy] = bSpots()[HK], AX = CX + hx * S, AY = CY + hy * S;
      const ZX = 730, ZY = 610, ZR = 180, zO = prog(t, cue(2) + 0.4, 0.4);
      if (zO > 0) {
        const d3 = cueE(3) - cue(3);
        out += `<circle cx="${AX}" cy="${AY}" r="${22 + Math.sin(t * 5) * 2}" fill="none" stroke="${C.ochre}" stroke-width="6" opacity="${zO}"/>`;
        out += zoomLines(AX + 20, AY, ZX, ZY, ZR, zO);
        const cutK = prog(t, cue(3) + d3 * 0.12, 0.7), qk = prog(t, cue(3) + d3 * 0.5, 0.3);
        let z = `<circle r="${ZR + 20}" fill="#fff" filter="url(#shadow)"/><circle r="${ZR}" fill="#fff8e6" stroke="${C.ochre}" stroke-width="6"/>` + g(achBig(128), { r: 12 });
        if (cutK > 0) z += `<line x1="-140" y1="-10" x2="${lerp(-140, 140, cutK)}" y2="${lerp(-10, 10, cutK)}" stroke="${C.red}" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round"/>`;
        z += g(text(0, 6, '？', { size: 160, w: 900, fill: '#fff', extra: `stroke="${SB.achD}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), { o: qk, s: Math.max(back(qk), 0.001) });
        out += pop(z, t, cue(2) + 0.5, ZX, ZY);
        out += lab(620, 1190, 'たね…みたい？', prog(t, cue(2) + 0.9, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: SB.achD, size: 48 });
        out += lab(620, 1190, 'わったら、なかには？', prog(t, cue(3) + 0.2, 0.3), { col: C.redUi, size: 48 });
      }
      out += kidShow('S', t, 950, 1250, { s: 0.7, start: 0.4, n: 0, side: 'left', size: 38, look: [-8, -3], end: cue(2) + 0.2 });
      return out;
    },
    // 2. つぶつぶは種ではない。一粒一粒が、いちごの本当の「実」。1こ食べると何百もの実を食べている
    real(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const CX = 540, CY = 690, S = 250;
      const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
      const hiK = prog(t, cue(1) + 0.2, 0.5) * (1 - prog(t, cue(2) - 0.3, 0.4)), allK = prog(t, cue(2) + 0.2, 0.5);
      out += pop(berry(S, { hi: i => Math.max(hiK * (i === HK ? 1 : 0), allK * (0.5 + 0.5 * Math.sin(t * 6 - i * 0.9))) }), t, 0.2, CX, CY);
      const [hx, hy] = bSpots()[HK], AX = CX + hx * S, AY = CY + hy * S;
      const aO = prog(t, cue(0) + 0.3, 0.3) * (1 - prog(t, cue(1) - 0.1, 0.3)), xk = prog(t, cue(0) + d0 * 0.55, 0.3);
      out += tag(AX, AY, 820, 450, 'たね？', aO, { col: C.muted, size: 56 });
      out += g(cross(820, 450, 0.55), { o: xk * aO });
      const bO = prog(t, cue(1) + 0.1, 0.3) * (1 - prog(t, cue(2) - 0.1, 0.3));
      out += tag(AX, AY, 700, 450, 'ほんとうの「み」', bO, { col: SB.redD, size: 56 });
      if (bO > 0) {
        let c = card(720, 240) + g(achBig(80), { x: -240, y: 0, r: 12 }) + text(-130, 0, '＝', { size: 80, w: 900, fill: C.muted });
        c += ctext(110, -42, 'つぶ 1つが', { size: 52, w: 900 }) + ctext(110, 44, 'み 1つ', { size: 64, w: 900, fill: SB.redD });
        out += g(pop(c, t, fr(1, 0.35), 540, 1120), { o: bO });
      }
      out += lab(540, 450, 'いちご 1こ ＝ なんびゃくもの み', prog(t, cue(2) + 0.1, 0.3), { col: SB.redD, size: 46 });
      out += kidShow('B', t, 130, 1250, { s: 0.7, start: cue(3) - 0.9, n: 0, side: 'right', size: 38, look: [8, -3] });
      return out;
    },
    // 3. つぶを一粒、大きくして割ってみる。かたい皮の中に、小さな種がひとつ。種の中には芽の赤ちゃん
    inside(t) {
      let out = `<rect width="${W}" height="1920" fill="#fff6da"/>`;
      const BX = 220, BY = 560, BS = 130, CX = 660, CY = 900, R = 200;
      const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
      out += pop(berry(BS), t, 0.2, BX, BY);
      const [hx, hy] = bSpots()[HK], AX = BX + hx * BS, AY = BY + hy * BS;
      const zO = prog(t, cue(0) + d0 * 0.3, 0.4);
      out += g(lensIcon(), { x: lerp(BX + 200, AX, eio(prog(t, cue(0) + 0.2, 0.9))), y: lerp(BY - 140, AY, eio(prog(t, cue(0) + 0.2, 0.9))), s: 0.5, o: prog(t, cue(0) + 0.1, 0.3) * (1 - prog(t, cue(1), 0.4)) });
      if (zO > 0) {
        const crack = prog(t, cue(0) + d0 * 0.68, 0.6), open = eio(prog(t, cueE(0) + 0.35, 0.8));
        out += g(`<line x1="${AX + 20}" y1="${AY}" x2="${CX - R * 0.7}" y2="${CY - R * 0.7}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/>`, { o: zO * (1 - prog(t, cue(1) - 0.2, 0.4)) });
        const shake = crack > 0 && open <= 0 ? Math.sin(t * 40) * 3 * prog(t, cue(0) + d0 * 0.68, 0.3) : 0;
        const seedHi = win(t, cue(1) + d1 * 0.45, cue(2) - 0.2, 0.4) * (0.7 + 0.3 * Math.sin(t * 6));
        const emb = prog(t, cue(2) + d2 * 0.25, 0.8);
        out += pop(`<ellipse cx="0" cy="${R + 26}" rx="${R * 0.62}" ry="18" fill="#000" opacity="0.08"/>` + g(achBig(R, { open, crack, seedHi, emb }), { x: shake }), t, cue(0) + d0 * 0.32, CX, CY);
        const fl = win(t, cueE(0) + 0.35, cueE(0) + 1.1, 0.2);
        [[-250, -190, 30], [250, -210, 38], [290, 40, 26], [-300, 150, 22]].forEach(([x, y, r], i) => { out += sparkle(CX + x, CY + y, r, fl * (0.6 + 0.4 * Math.sin(t * 9 + i))); });
        out += lab(680, 450, 'つぶを ひとつぶ、おおきく', zO * (1 - prog(t, cueE(0) + 0.2, 0.3)), { col: SB.achD, size: 42 });
        out += lab(680, 450, 'パカッ！', win(t, cueE(0) + 0.35, cue(1) - 0.05, 0.2), { col: C.redUi, size: 54 });
      }
      out += tag(CX + R * 0.6, CY - R * 0.42, 900, 560, 'かたい かわ', prog(t, cue(1) + 0.3, 0.3), { col: SB.achD, size: 46 });
      out += tag(CX + R * 0.2, CY - R * 0.12, 990, 780, 'たね', prog(t, fr(1, 0.5), 0.3), { col: '#8a6f3a', size: 54 });
      out += pop(badge('たねは ひとつ', { fill: '#8a6f3a', size: 48 }), t, fr(1, 0.75), 540, 1195, { end: cue(2) + d2 * 0.2 });
      out += tag(CX + R * 0.08, CY + R * 0.34, 700, 1195, 'めの あかちゃん', prog(t, fr(2, 0.4), 0.3), { col: SB.embD, size: 48 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${SB.pink}"/>` + g(berry(300), { x: 540, y: 900 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'つぶの なかには', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'たねが ひとつ！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('つぶは かたいので、じぶんで わろうと しないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
