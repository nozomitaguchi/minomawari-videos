// バナナと れいぞうこ ショート：縦の画面（1080×1920）用に描いた場面。道具（バナナ・むいた バナナ・れいぞうこ・おんどけい・ゆき・やし・さいぼう）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => o <= 0 ? '' : g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>`, { o }) + lab(bx, by, str, o, { col, size });
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const kitchenV = () => `<rect width="${W}" height="1920" fill="${BF.wall}"/><rect y="1200" width="${W}" height="720" fill="${BF.floor}"/><rect y="1192" width="${W}" height="14" fill="#cfae7e"/>`;
const tableV = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" rx="10" fill="#b98a55"/><rect x="${x - w / 2 + 30}" y="${y + 26}" width="24" height="${1200 - y - 26}" fill="#a2743f"/><rect x="${x + w / 2 - 54}" y="${y + 26}" width="24" height="${1200 - y - 26}" fill="#a2743f"/>`;

window.SHORT = {
  words: ['バナナ', '冷蔵庫', 'まっ黒', '黒く', '暖かい国', '寒いのが苦手', '13度から14度', '13度', 'ずっと寒い', '皮の細胞', '酵素', '中身は白いまま', '中身'],
  capMax: 11,
  override: {
    // 1. 黄色いバナナ → 冷蔵庫に入れたら次の日まっ黒 → 冷やしただけなのに、どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), D = cueE(1) - c1, at = k => c1 + D * k, FX = 760, FY = 1200, S = 0.95;
      let out = kitchenV();
      const open = Math.max(win(t, at(0.02), at(0.3), D * 0.07), prog(t, at(0.74), D * 0.08));
      const mv = eio(prog(t, at(0.1), D * 0.12)), inFr = mv >= 1, blk = t > at(0.5) ? 1 : 0;
      const ban = g(banana(blk), { s: lerp(0.95, 0.72, mv) });
      out += elAt(fridge(open, inFr ? g(ban, { x: -10, y: -470 }) : ''), FX, FY, S);
      out += tableV(260, 1000, 420);
      if (!inFr) out += g(ban, { x: lerp(260, FX - 10 * S, mv), y: lerp(920, FY - 470 * S, mv) - Math.sin(mv * Math.PI) * 120, o: prog(t, 0.2, 0.3) });
      if (inFr && open > 0.6 && blk) out += [0, 1, 2].map(i => snow(FX - 140 + i * 105, FY - 570 + Math.sin(t * 2 + i) * 10, 16, 0.8, t * 30)).join('');
      out += head('きいろくて おいしそう', t, c0 + 0.2, c1 - 0.1, C.ochre, 48);
      out += head('れいぞうこに いれると…', t, c1 + 0.2, at(0.5), C.blueUi, 46);
      out += pop(badge('つぎのひ', { fill: C.ochre, size: 50 }), t, at(0.5), 260, 760, { end: c2 + 0.2 });
      out += head('かわが まっくろ！', t, at(0.76), c2 - 0.1, BF.blk, 50);
      out += head('ひやした だけなのに、どうして？', t, c2 + 0.2, 1e9, C.redUi, 42);
      out += pop(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(2, 0.4), 260, 800);
      return out;
    },
    // 2. バナナは暖かい国で育つ → だから寒いのが苦手 → 船の中も13〜14度にたもって運ぶ
    warm(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), SEA = 1040;
      const sh = eio(prog(t, c2 - 0.5, 1.0));
      let out = `<rect width="${W}" height="1920" fill="${BF.sky}"/>`;
      out += sunDisc(880 + sh * 400, 620, 70, 0) + cloud(260 - sh * 300, 640, 0.7);
      out += `<rect y="${SEA}" width="${W}" height="900" fill="${BF.sea}"/>` + [0, 1, 2, 3].map(i => `<path d="M ${((i * 380 + t * 40) % 1480) - 200} ${SEA + 40 + (i % 3) * 60} q 40 -22 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`).join('');
      out += g(`<ellipse cx="0" cy="40" rx="460" ry="120" fill="#ecd9a0"/><ellipse cx="-30" cy="10" rx="350" ry="80" fill="#8fcf7c"/>` + palm(-220, 0, 1.2) + palm(60, 10, 0.95) + palm(250, 20, 0.75), { x: 380 - sh * 1300, y: SEA });
      const cold = win(t, c1 + 0.2, c2 - 0.5, 0.3), bO = 1 - prog(t, c2 - 0.6, 0.4);
      if (bO > 0) {
        out += g(g(banana(0, { face: cold > 0.5 ? 'cold' : 'ok', t }), { s: 1.1 }) + [0, 1, 2].map(i => snow(-170 + i * 170, -160 + Math.sin(t * 3 + i * 2) * 14, 32, cold, t * 40 + i * 20)).join(''), { x: 780, y: 880, o: bO * prog(t, c0 + 0.6, 0.4) });
      }
      out += head('あたたかい くにで そだつ', t, c0 + 0.3, c1 - 0.1, '#d4612a', 48);
      out += head('だから、さむいのが にがて', t, c1 + 0.2, c2 - 0.1, C.blueUi, 46);
      // ふね（みぎへ すすむ。へさきが みぎ）
      if (sh > 0) {
        const sx = lerp(-400, 480, eo(prog(t, c2 - 0.4, 2.4))) + (t - c2) * 10, bob = Math.sin(t * 1.8) * 6;
        let s = `<path d="M -330 0 L 300 0 L 400 -90 L -360 -90 Z" fill="#3d5a73"/><rect x="-360" y="-104" width="770" height="18" rx="6" fill="#e9eef2"/><rect x="-330" y="-250" width="150" height="150" rx="10" fill="#f4f6f8"/><rect x="-306" y="-226" width="100" height="40" rx="6" fill="#9fd0ea"/><rect x="-290" y="-310" width="40" height="64" fill="#c4553f"/>`;
        s += `<rect x="-150" y="-290" width="500" height="186" rx="14" fill="#fff" stroke="#9aa7b0" stroke-width="7"/>`;
        [[-60, -230], [100, -230], [260, -230], [20, -150], [180, -150]].forEach(([x, y]) => { s += g(banana(0, { green: 1 }), { x, y, s: 0.36 }); });
        out += g(s, { x: sx, y: SEA + 110 + bob, s: 0.9 });
        const tO = prog(t, c2 + 0.6, 0.5);
        out += g(`<rect x="-150" y="-300" width="520" height="360" rx="30" fill="#fff" opacity="0.9"/>` + thermo(13.5, { h: 250, band: [13, 14], marks: [[13.5, '13〜14ど', '#c8602c']] }) + text(110, -260, 'ふねの なかの おんど', { size: 36, w: 900 }), { x: 440, y: 815, o: tO });
        out += head('ふねの なかも 13〜14ど', t, c2 + 0.3, 1e9, '#c8602c', 48);
      }
      return out;
    },
    // 3. 冷蔵庫の中は船の中よりずっと寒い → 13度より寒いと皮の細胞がこわれる → 酵素のはたらきでできたものが皮を黒く変える
    cells(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), FX = 300, FY = 1200, FS = 0.9;
      let out = kitchenV();
      const br = prog(t, c1 + 2.0, 2.6), dk = prog(t, c2 + 2.2, 3.2);
      const aO = 1 - prog(t, c1 + 0.3, 0.5);
      if (aO > 0) {
        const T = lerp(13.5, 4, eio(prog(t, c0 + 1.2, 1.8)));
        let a = elAt(fridge(prog(t, 0.2, 0.5), g(banana(0), { x: -10, y: -470, s: 0.7 }) + [0, 1, 2].map(i => snow(-140 + i * 105, -600 + Math.sin(t * 2 + i) * 10, 16, 0.8, t * 30)).join('')), FX, FY, FS);
        a += g(`<rect x="-130" y="-470" width="470" height="560" rx="30" fill="#fff" opacity="0.92"/>` + thermo(T, { h: 420, marks: [[13, '13ど', '#c8602c']] }), { x: 720, y: 1130 });
        a += g(ctext(910, 1010, 'れいぞうこは', { size: 36, w: 900, fill: C.blueUi }) + ctext(910, 1065, 'ずっと さむい', { size: 38, w: 900, fill: C.blueUi }), { o: prog(t, c0 + 2.2, 0.4) });
        out += g(a, { o: aO });
        out += head('ふねの なかより ずっと さむい', t, c0 + 0.3, c1 - 0.1, C.blueUi, 44);
      }
      // ルーペ：かわの さいぼう
      const lO = prog(t, c1 + 0.5, 0.6);
      if (lO > 0) {
        const LX = 540, LY = 860, R = 330;
        let v = `<clipPath id="vcellc"><circle r="${R}"/></clipPath><g clip-path="url(#vcellc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="${mix('#f6dc70', '#3a2a1e', dk * 0.8)}"/>${cellGrid(t, br, dk)}`;
        const ez = prog(t, c2 + 0.3, 1.2);
        if (ez > 0) for (let i = 0; i < 14; i++) { const x = -250 + rnd(i, 61) * 500, y = -250 + rnd(i, 62) * 500, k = clamp(ez * 1.5 - rnd(i, 63) * 0.5); v += `<circle cx="${x + Math.sin(t * 2 + i) * 14}" cy="${y + Math.cos(t * 1.7 + i) * 14}" r="${14 * k}" fill="#e8892e" stroke="#fff" stroke-width="4"/>`; }
        v += [0, 1, 2, 3].map(i => snow(-210 + i * 140, -260 + ((t * 70 + i * 90) % 560), 26, win(t, c1 + 1.2, c2 + 0.5, 0.4), t * 40)).join('');
        v += `</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/>`;
        out += g(v, { x: LX, y: LY, s: lerp(0.6, 1, eo(lO)), o: lO });
        out += g(banana(dk), { x: 880, y: 1200, s: 0.5, o: lO });
        out += head('13どより さむいと…', t, c1 + 0.2, c1 + 2.6, C.blueUi, 46);
        out += head('かわの さいぼうが こわれる', t, c1 + 2.8, c2 - 0.1, C.redUi, 46);
        out += head('こうその はたらきで…', t, c2 + 0.3, c2 + 3.4, '#d0761f', 46);
        out += head('かわが くろく かわる', t, c2 + 3.6, 1e9, BF.blk, 48);
        out += lab(210, 1215, 'かわの さいぼう', lO, { size: 38, col: C.blueUi });
      }
      return out;
    },
    // 4. でも、皮をむくと中身は白いまま → 黒くなっても中身にはえいきょうなし
    inside(t) {
      const c0 = cue(0), c1 = cue(1), X = 540, Y = 870;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const pk = prog(t, c0 + 1.4, 0.5);
      out += g(g(banana(1), { s: 1.6 }), { x: X, y: Y - 40, o: 1 - pk, s: lerp(1, 0.9, pk) });
      if (pk > 0) {
        out += g(bananaPeeled(1), { x: X, y: Y, o: pk, s: Math.max(back(pk), 0.001) * 1.2 });
        const sp = prog(t, c0 + 2.2, 0.5);
        out += sparkleB(400, 640, 34, sp) + sparkleB(690, 720, 24, sp) + sparkleB(670, 580, 18, sp);
        out += tag(X + 40, Y - 200, 850, 620, 'なかみ', prog(t, c0 + 2.4, 0.3), { size: 44, col: C.accent });
        out += tag(X - 200, Y + 150, 200, 1180, 'くろい かわ', prog(t, c0 + 2.0, 0.3), { size: 42, col: BF.blk });
      }
      out += head('かわは まっくろ…', t, c0 + 0.2, c0 + 1.5, BF.blk, 48);
      out += head('なかみは しろい まま', t, c0 + 1.9, c1 - 0.1, C.accent, 50);
      out += head('なかみには えいきょう なし', t, c1 + 0.2, 1e9, C.blueUi, 46);
      return out;
    },
  },
  outro(t) {
    let out = kitchenV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('さむすぎて、かわの', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('さいぼうが こわれるから！', 72, C.red), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(banana(0), { x: -230, s: 0.6 }) + `<path d="M -50 0 h 90 m -30 -26 l 30 26 l -30 26" stroke="${C.ochre}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + g(banana(1), { x: 230, s: 0.6 }), t, 0.9, 540, 1080);
    return out;
  },
};
})();
