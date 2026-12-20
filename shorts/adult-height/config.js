// せの たかさ ショート：縦の画面（1080×1920）用に描いた場面。道具（せいくらべの いた・大人・ながい ほね・やわらかい いた・コインの つぶ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const roomV = FY => `<rect width="${W}" height="1920" fill="${HB.wall}"/><rect x="0" y="${FY}" width="${W}" height="${1920 - FY}" fill="${HB.floor}"/><rect x="0" y="${FY}" width="${W}" height="12" fill="${HB.floorDk}"/>`;
// たての ほね（まん中が BX, BY）。本編の boneH を 90度 まわして おく
const BX = 540, BY = 820, BS = 0.62;
const boneV = (H, o) => g(boneH(H, o), { x: BX, y: BY, s: BS, r: 90 });
const plateYs = (H, pt = 26) => { const d = plateX(H, 120, pt) * BS; return [BY - d, BY + d]; };

window.SHORT = {
  words: ['背', 'のびなく', '骨', '板', '長く', '細胞', 'コイン', '入れかわる', '合図', 'かたい骨'],
  capMax: 11,
  override: {
    // 1. 子どもは毎年ぐんぐん背がのびる。でも お父さんやお母さんは 去年と同じ高さ。どうして？
    hook(t) {
      const FY = 1170;
      let out = roomV(FY) + board(300, FY, 760, 170) + board(760, FY, 760, 170);
      const gk = eio(prog(t, cue(0) + 0.8, 2.0));
      const ks = lerp(0.85, 1.0, gk);
      const kh0 = FY - 398 * 0.85, kh1 = FY - 398 * 1.0;
      out += g(grownup(t, { h: 640, look: [-6, 0] }), { x: 760, y: FY, o: prog(t, 0.2, 0.4) });
      out += bmark(760, FY - 640, 'きょねんも ことしも', t, cue(1) + 0.8, { col: C.blueUi, w: 170, size: 28 });
      out += kidShow('B', t, 300, FY, { s: ks, start: 0.1, n: 0, side: 'right', size: 34, enter: 'pop' });
      out += bmark(300, kh0, 'きょねん', t, cue(0) + 0.4, { col: C.muted, w: 170, size: 28, end: cue(0) + 2.4 });
      out += bmark(300, kh1, 'ことし', t, cue(0) + 2.6, { col: C.accent, w: 170, size: 28 });
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(3) + 0.4, 540, 560);
      return out;
    },
    // 2. 足の骨の両はしの近くに、うすくて やわらかい板。骨は この板のところで 長くなる
    plate(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const gr = eo(prog(t, cue(1) + 0.4, 2.4)), H = 560 + 50 * gr;
      const pulse = win2(t, cue(0) + 1.2, cueE(1) + 1, 0.4) * (0.6 + 0.4 * Math.sin(t * 5));
      out += boneV(H, { pt: 26, pulse });
      out += lab2(200, BY, 'あしの ほね', prog(t, 0.3, 0.3), { col: HB.boneTx, size: 38 });
      const [ya, yb] = plateYs(H), lo = prog(t, cue(0) + 1.4, 0.3);
      if (lo > 0) out += g(`<path d="M 600 ${ya} L 800 ${BY - 40} M 600 ${yb} L 800 ${BY + 40}" stroke="${HB.plateDk}" stroke-width="5" fill="none"/><circle cx="600" cy="${ya}" r="9" fill="${HB.plateDk}"/><circle cx="600" cy="${yb}" r="9" fill="${HB.plateDk}"/>`, { o: lo });
      out += lab2(860, BY, 'やわらかい いた', lo, { col: HB.plateDk, size: 36 });
      // のびる
      const ao = prog(t, cue(1) + 0.5, 0.4);
      if (ao > 0) {
        const [y0a] = plateYs(560);
        out += g(arrow2(400, y0a - 40, 400, ya - 60, HB.grow, 12) + arrow2(400, 1640 - y0a + 40, 400, yb + 60, HB.grow, 12), { o: ao });
        out += lab2(250, ya - 40, 'のびる', ao, { col: HB.growDk, size: 38 });
      }
      return out;
    },
    // 3. 「細胞」という小さなつぶが ふえて、コインを積んだように ならぶ。ふえては 入れかわる くり返しで、骨は 少しずつ 長くなる
    grow(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const x0 = 160, x1 = 760, y0 = 430, y1 = 1130, pt = 560, pb = 860, cxm = (x0 + x1) / 2;
      const dN = cueE(0) - cue(0);
      const grow1 = clamp((t - cue(0) - 0.5) / Math.max(1.5, dN - 1.2));
      const flow = Math.max(0, t - cue(1) - 0.3) * 0.8;
      let p = `<clipPath id="czv"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="28"/></clipPath><g clip-path="url(#czv)">`;
      p += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${pt - y0}" fill="${HB.bone}"/><rect x="${x0}" y="${pt}" width="${x1 - x0}" height="${pb - pt}" fill="${HB.plate}"/><rect x="${x0}" y="${pb}" width="${x1 - x0}" height="${y1 - pb}" fill="${HB.bone}"/>`;
      const nb = clamp(flow / 1.2);
      if (nb > 0) p += `<linearGradient id="nbgv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HB.newBone}"/><stop offset="1" stop-color="${HB.newBone}" stop-opacity="0"/></linearGradient><rect x="${x0}" y="${pb}" width="${x1 - x0}" height="${Math.min(150, 40 + flow * 20)}" fill="url(#nbgv)" opacity="${nb}"/>`;
      const scroll = flow * 34;
      for (let k = 0; k < 16; k++) { const x = x0 + 40 + rnd(k, 31) * (x1 - x0 - 80), y = pb + 24 + ((rnd(k, 32) * 220 + scroll) % 220); p += `<ellipse cx="${x}" cy="${y}" rx="${16 + rnd(k, 33) * 12}" ry="${9 + rnd(k, 34) * 6}" fill="${HB.hole}" opacity="${clamp((y - pb - 16) / 30)}"/>`; }
      for (let k = 0; k < 7; k++) p += `<ellipse cx="${x0 + 60 + rnd(k, 41) * (x1 - x0 - 120)}" cy="${y0 + 26 + rnd(k, 42) * 36}" rx="${16 + rnd(k, 43) * 10}" ry="${8 + rnd(k, 44) * 5}" fill="${HB.hole}"/>`;
      for (let i = 0; i < 6; i++) {
        const x = x0 + 60 + i * 96, g1 = clamp(grow1 * 1.3 - rnd(i, 21) * 0.3);
        const c = 1 + 7 * g1 + Math.max(0, flow - rnd(i, 22) * 0.6), n = Math.floor(c), fr = c - n;
        for (let j = Math.max(0, n - 12); j <= n; j++) {
          const y = pt + 26 + (c - j) * 34; if (y > pb + 110) continue;
          const conv = clamp((y - (pb - 26)) / 44);
          p += coin(x, y, j === n ? fr : 1, mix(HB.cell, HB.newBone, conv), 1 - clamp((y - pb - 50) / 50));
        }
      }
      p += `<line x1="${x0}" y1="${pt}" x2="${x1}" y2="${pt}" stroke="${HB.plateDk}" stroke-width="5"/><line x1="${x0}" y1="${pb}" x2="${x1}" y2="${pb}" stroke="${HB.plateDk}" stroke-width="5"/>`;
      p += `</g><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="28" fill="none" stroke="${C.blueUi}" stroke-width="9"/>`;
      p += ctext(cxm, y0 + 80, 'ほねの はしっこ', { size: 40, w: 900, fill: HB.boneTx });
      p += g(`<rect x="${cxm - 180}" y="${y1 - 96}" width="360" height="70" rx="35" fill="${HB.bone}" opacity="0.9"/>` + ctext(cxm, y1 - 60, 'かたい ほね', { size: 40, w: 900, fill: HB.boneTx }), { o: prog(t, cue(1) + 0.3, 0.4) });
      out += g(p, { o: prog(t, 0.1, 0.4) });
      out += tag(x1 - 14, pt + 30, 900, 470, 'やわらかい いた', prog(t, 0.4, 0.3) * (1 - prog(t, cue(0) + 1.4, 0.3)), { col: HB.plateDk, size: 32 });
      out += lab2(460, 1210, 'つぶ（さいぼう）が ふえる', win2(t, cue(0) + 1.0, cue(1) + 0.4), { col: HB.cellDk, size: 38 });
      const co = win2(t, at(0, 0.55), cue(1) + 0.4);
      if (co > 0) out += g([0, 1, 2, 3, 4].map(m => `<ellipse cx="0" cy="${-m * 14}" rx="40" ry="12" fill="${C.yellow}" stroke="#b98400" stroke-width="4"/>`).join(''), { x: 940, y: 640, o: co }) + g(text(0, 0, 'コインみたい', { size: 32, w: 900 }), { x: 940, y: 700, o: co });
      out += tag(x1 - 14, pb + 20, 910, 960, 'かたい ほねに', prog(t, cue(1) + 0.8, 0.3), { col: HB.growDk, size: 32 });
      out += lab2(460, 1210, 'くりかえして すこしずつ ながく', prog(t, at(1, 0.45), 0.3), { col: HB.growDk, size: 38 });
      return out;
    },
    // 4. 大人に近づくと、体の中で合図が出て、つぶが ふえるのを やめる。やわらかい板は ぜんぶ かたい骨に。板が なくなると、骨は もう 長くならない
    stop(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const sig = prog(t, cue(0) + 0.8, 0.4), still = prog(t, at(0, 0.7), 0.8);
      const fill = eio(prog(t, cue(1) + 0.5, 2.2)), pt = lerp(26, 0.01, fill);
      out += boneV(610, { pt, scar: fill, dots: fill > 0.4 ? -1 : 1 - still, t });
      const [ya, yb] = plateYs(610, pt);
      // 合図
      if (sig > 0) {
        out += pop(`<circle r="62" fill="${C.redUi}" stroke="#fff" stroke-width="8"/>` + ctext(0, 4, 'とまれ', { size: 34, w: 900, fill: '#fff' }), t, cue(0) + 0.8, 230, 640);
        out += g(lab2(230, 760, 'からだの あいず', 1, { col: C.redUi, size: 32 }), { o: sig });
        out += g(`<path d="M 300 640 Q 420 600 ${BX - 50} ${ya}" fill="none" stroke="${C.redUi}" stroke-width="6" stroke-dasharray="10 12"/>`, { o: sig * (1 - fill) });
      }
      out += lab2(850, ya, lerp(0, 1, fill) > 0.5 ? 'かたい ほねに なった' : 'やわらかい いた', prog(t, 0.3, 0.3), { col: fill > 0.5 ? HB.boneTx : HB.plateDk, size: 34 });
      out += lab2(850, yb, 'つぶが ふえない', win2(t, at(0, 0.75), cue(1) + 0.4), { col: C.muted, size: 34 });
      // もう のびない
      const no = prog(t, cue(2) + 0.4, 0.4);
      if (no > 0) {
        out += g(arrow2(400, ya + 10, 400, ya - 90, '#9aa1a8', 12) + `<path d="M 370 ${ya - 70} L 430 ${ya - 10} M 430 ${ya - 70} L 370 ${ya - 10}" stroke="${C.redUi}" stroke-width="12" stroke-linecap="round"/>`, { o: no });
        out += pop(badge('もう ながく ならない', { fill: C.blueUi, size: 46, pad: 36 }), t, cue(2) + 0.8, 540, 1200);
      }
      return out;
    },
  },
  outro(t) {
    let out = roomV(1170) + board(300, 1170, 760, 170) + g(grownup(t, { h: 640 }), { x: 760, y: 1170 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ほねを のばす ばしょが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'なくなる！', { size: 96, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('せの たかさは ひと それぞれ', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
