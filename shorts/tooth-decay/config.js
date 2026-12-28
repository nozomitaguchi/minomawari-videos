// むしば ショート：縦の画面（1080×1920）用に描いた場面。道具（おくば・はぐき・さいきん・さとう・さん・つば・かべ・つなひきの ひと）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (c = CT.bg) => `<rect width="${W}" height="1920" fill="${c}"/>`;

window.SHORT = {
  words: ['茶色い穴', 'むし歯', '白いよごれ', '小さな細菌', '細菌のかたまり', '砂糖', '酸', 'つば', 'つなひき'],
  capMax: 11,
  override: {
    // 1. 歯に茶色い穴。これが むし歯。どうして できる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), GX = 540, GY = 760, S = 2.7;
      let out = bgV();
      const hk = eo(prog(t, c0 + 0.9, 1.6)) * 0.8;
      out += g(gum(420, 72), { x: GX, y: GY, s: S });
      [-300, 0, 300].forEach((dx, i) => { out += g(molar('vhk' + i, { hole: i === 1 ? hk : 0, face: i === 1 ? (hk > 0.3 ? 'sad' : 'smile') : null }), { x: GX + dx, y: GY, s: S }); });
      out += g(gum(420, 72), { x: GX, y: GY, s: S });
      out += head('ちゃいろい あな', t, c0 + 1.6, c1 - 0.1, CT.hole, 50);
      out += head('これが むしば', t, c1 + 0.1, c2 - 0.1, CT.hole, 54);
      out += head('どうして できるの？', t, c2 + 0.3, 1e9, C.redUi, 50);
      out += g(arrow2(GX, 520, GX, 590, CT.hole, 9), { o: win(t, c0 + 1.7, c2 - 0.1, 0.3) });
      out += kidShow('B', t, 770, 1250, { s: 0.62, start: 0.3, n: 0, bubble: false, look: [-6, -8], eyes: hk > 0.3 ? 'wide' : 'open' });
      out += kidShow('S', t, 310, 1250, { s: 0.62, start: 0.1, n: 1, bubble: false, look: [6, -8], eyes: hk > 0.3 ? 'wide' : 'open' });
      out += pop(bigQ(140), t, cueF(2, 0.4), 540, 1120);
      return out;
    },
    // 2. 歯の表面の白いよごれ → 大きくすると細菌がたくさん → 歯垢は細菌のかたまり
    plaque(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), TX = 330, TY = 660, S = 2.8, LX = 650, LY = 1000, LR = 225;
      let out = bgV();
      const pk = prog(t, c0 + 0.6, 0.8);
      out += pop(g(molar('vpq', { plaque: pk, face: 'smile' }), { s: S }) + g(gum(150, 70), { s: S }), t, 0.2, TX, TY, { d: 0.5 });
      const PX = TX - 48 * S, PY = TY - 8 * S;
      out += tag(PX - 6, PY, 250, 1010, 'しろい よごれ', win(t, c0 + 1.2, c1 + 0.1, 0.3), { size: 42, col: C.ochre });
      const lo = prog(t, c1 + 0.2, 0.4);
      if (lo > 0) {
        let z = `<path d="M ${PX} ${PY - 20} L ${LX - 60} ${LY - LR + 10} M ${PX - 10} ${PY + 26} L ${LX - LR + 10} ${LY - 40}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
        z += `<rect x="${LX + LR * 0.62}" y="${LY + LR * 0.62}" width="44" height="150" rx="22" fill="${C.ochre}" transform="rotate(-45 ${LX + LR * 0.7} ${LY + LR * 0.7})"/>`;
        z += `<circle cx="${LX}" cy="${LY}" r="${LR}" fill="#fff8df" stroke="${C.blueUi}" stroke-width="18"/>`;
        const B = [[-110, -90], [0, -130], [110, -80], [-150, 10], [-45, -20], [70, 10], [150, 30], [-100, 100], [10, 90], [110, 120], [-10, 165], [-60, -130], [60, -60], [-160, -70]];
        B.forEach(([bx, by], i) => {
          const st = c1 + 0.8 + i * 0.26, k = back(prog(t, st, 0.4));
          if (k > 0) z += g(bug(t, { seed: i }), { x: LX + bx + Math.sin(t * 2 + i) * 5, y: LY + by + Math.cos(t * 2.3 + i * 1.7) * 5, s: 0.8 * k, r: Math.sin(i * 3.3) * 18 });
        });
        out += g(z, { o: lo });
      }
      out += head('はに つく しろい よごれ', t, c0 + 0.4, c1 - 0.1, C.ochre, 46);
      out += head('ちいさな さいきんが たくさん', t, c1 + 0.9, c2 - 0.1, C.blueUi, 42);
      out += head('しこう ＝ さいきんの かたまり', t, c2 + 0.2, 1e9, CT.bugD, 42);
      out += lab(TX + 250, 560, 'しこう', prog(t, c2 + 0.3, 0.3), { size: 50, col: C.ochre });
      return out;
    },
    // 3. 細菌が砂糖を食べる → すっぱい酸を出す → 酸が歯のいちばん外がわを少しずつとかす
    acid(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 250, BY = 680, DX = -640, DY = 330;
      let out = bgV(C.paper);
      let eat = 0, sg = '';
      for (let i = 0; i < 5; i++) {
        const st = c0 + 0.5 + i * 0.7, k = prog(t, st, 0.9);
        if (k > 0 && k < 1) { sg += g(sugar(34), { x: lerp(120 + (i % 2) * 60, BX, eo(k)), y: lerp(1150, BY + 40, eo(k)), r: k * 200, s: 1 - 0.5 * prog(k, 0.8, 0.2) }); eat = Math.max(eat, prog(k, 0.5, 0.3) * (1 - prog(k, 0.9, 0.1))); }
        if (k >= 1 && t - st - 0.9 < 0.35) eat = Math.max(eat, 0.5 + 0.5 * Math.sin((t - st - 0.9) * 40));
      }
      const HV = i => [420 + (i % 3) * 52, 800 + Math.floor(i / 3) * 62 + (i % 2) * 14], STEP = Math.max(0.4, (cueE(2) - 1.2 - (c2 + 0.7)) / 7);
      let ac = '', puff = 0; const goneAt = [];
      for (let i = 0; i < 7; i++) {
        const st = c1 + 0.5 + i * 0.28, k = prog(t, st, 0.6), hs = c2 + 0.7 + i * STEP, hk = prog(t, hs, 0.7), [hx, hy] = HV(i), [dx0, dy0] = dentPos(i), dx = dx0 + DX, dy = dy0 + DY;
        goneAt.push(hs + 0.7);
        if (k <= 0) continue;
        if (k < 1) puff = Math.max(puff, 1 - k);
        const x = hk > 0 ? lerp(hx, dx - 30, eo(hk)) : lerp(BX + 50, hx, eo(k)), y = hk > 0 ? lerp(hy, dy, eo(hk)) : lerp(BY + 14, hy, eo(k)) + Math.sin(t * 2.2 + i) * 6;
        const o = 1 - prog(t, hs + 0.9, 0.8);
        if (o > 0) ac += g(acidDrop(22), { x, y, o, s: Math.max(back(k), 0.001) });
      }
      const wo = prog(t, c1 + 0.2, 0.5);
      if (wo > 0) {
        out += g(g(wall(i => prog(t, goneAt[i], 0.9)), { x: DX, y: DY }), { o: wo });
        out += lab(830, 1150, 'はの そとがわ', wo, { size: 42, col: CT.enamelD });
      }
      out += sg;
      out += g(bug(t, { open: Math.max(eat, puff), seed: 0 }), { x: BX + Math.sin(t * 30) * eat * 3, y: BY, s: 2.8 * (1 + 0.03 * Math.sin(t * 5)) });
      out += ac;
      out += lab(BX, BY + 135, 'さいきん', prog(t, 0.4, 0.3), { size: 44, col: CT.bugD });
      out += lab(170, 1200, 'さとう', win(t, c0 + 0.4, c1 + 0.2, 0.3), { size: 46, col: C.muted });
      out += lab(300, 1010, 'すっぱい「さん」', prog(t, c1 + 0.9, 0.3), { size: 42, col: CT.acidD });
      out += head('さいきんが さとうを たべる', t, c0 + 0.4, c1 - 0.1, CT.bugD, 44);
      out += head('すっぱい「さん」を だす', t, c1 + 0.2, c2 - 0.1, CT.acidD, 46);
      out += head('さんが はを すこしずつ とかす', t, c2 + 0.3, 1e9, CT.acidD, 42);
      return out;
    },
    // 4. 歯を守るのは つば → 「とける」と「直す」のつなひき → とけるほうが勝ちつづけると むし歯
    saliva(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), TX = 540, TY = 700, RY = 1010;
      let out = bgV(C.paper);
      const s0 = cueF(0, 0.68), aO = 1 - prog(t, c1 - 0.3, 0.4), bO = prog(t, c1 - 0.1, 0.4);
      const lose = eio(prog(t, c2 + 0.4, 2.6)), hk = prog(t, c2 + 1.4, 2.0) * 0.8;
      // つば：はの まわりに あつまる
      if (aO > 0) {
        let a = '';
        for (let i = 0; i < 8; i++) {
          const st = s0 - 0.1 + i * 0.12, k = eo(prog(t, st, 0.9)); if (k <= 0) continue;
          const L = i % 2 === 0, an = (i / 8) * Math.PI * 2 + 0.4, tx = TX + Math.cos(an) * 250, ty = TY + 30 + Math.sin(an) * 190;
          a += g(spitDrop(1.3), { x: lerp(L ? -40 : 1120, tx, k), y: lerp(ty + 120, ty, k) + Math.sin(t * 2.4 + i) * 8, o: prog(t, st, 0.2) });
        }
        a += pop(spitDrop(3.4), t, s0, 540, 1080) + lab(540, 1210, 'つば', prog(t, s0 + 0.2, 0.3), { size: 60, col: CT.spitD });
        out += g(a, { o: aO });
      }
      out += g(molar('vtg', { hole: hk, face: lose > 0.5 ? 'sad' : 'smile' }) + gum(130, 72), { x: TX, y: TY, s: 2.6 });
      if (bO > 0) {
        // つなひき：ひだり＝さん（とかす）、みぎ＝つば（なおす）
        const sh = Math.sin((t - c1) * 2.1) * 42 * (1 - lose) - 105 * lose;
        let b = `<rect x="30" y="${RY + 84}" width="1020" height="16" rx="8" fill="#e4dccb"/><rect x="530" y="${RY + 60}" width="20" height="50" rx="6" fill="${C.redUi}"/>`;
        b += `<line x1="${f1(150 + sh)}" y1="${RY}" x2="${f1(930 + sh)}" y2="${RY}" stroke="#b8935a" stroke-width="14" stroke-linecap="round"/><line x1="${f1(150 + sh)}" y1="${RY}" x2="${f1(930 + sh)}" y2="${RY}" stroke="#8d6c3b" stroke-width="14" stroke-linecap="round" stroke-dasharray="4 22"/>`;
        b += `<path d="M ${f1(540 + sh)} ${RY - 4} v 70 l -26 -14 l -26 14 v -70 Z" fill="${C.red}" transform="translate(26 0)"/>`;
        [0, 1].forEach(i => { b += g(puller('acid', t, 16 + lose * 8, i), { x: 190 + i * 140 + sh, y: RY - 6 }); b += g(puller('spit', t, 16 - lose * 22, i), { x: 890 - i * 140 + sh, y: RY - 6 }); });
        b += lab(250, 1175, 'とかす（さん）', 1, { size: 42, col: CT.acidD }) + lab(830, 1175, 'なおす（つば）', 1, { size: 42, col: CT.spitD });
        out += g(b, { o: bO });
      }
      out += pop(bigQ(150), t, c0 + 1.0, 540, 1080, { end: s0 - 0.1 });
      out += head('はを まもって くれる ものは…', t, c0 + 0.4, s0 - 0.1, C.blueUi, 42);
      out += head('つば！', t, s0 + 0.1, c1 - 0.2, CT.spitD, 56);
      out += head('「とける」と「なおす」の つなひき', t, c1 + 0.3, c2 - 0.1, C.ink, 40);
      out += head('とける ほうが かちつづけると…', t, c2 + 0.2, c2 + 1.9, CT.acidD, 42);
      out += head('むしばに なる', t, c2 + 2.0, 1e9, CT.hole, 54);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#dff0ea');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('よごれの なかの さいきんが', 64, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('さんで はを とかすから！', 72, CT.acidD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(molar('vot', { hole: 0.7, face: 'sad' }), t, 0.9, 440, 1100, { s: 2.2 });
    out += pop(bug(t, { seed: 1 }), t, 1.1, 670, 1090, { s: 1.3 });
    return out;
  },
};
})();
