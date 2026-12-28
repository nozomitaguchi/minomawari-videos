// カメの こうら ショート：縦の画面（1080×1920）用に描いた場面。道具（よこから みた カメ・うえから みた カメ・ほね・ひとの むね・いわ・たいよう）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const pondV = t => `<rect width="${W}" height="1920" fill="${TU.sky}"/><ellipse cx="200" cy="720" rx="520" ry="110" fill="${TU.bank}"/><ellipse cx="900" cy="740" rx="460" ry="100" fill="${TU.bankDk}"/>` +
  `<rect y="740" width="${W}" height="1180" fill="${TU.water}"/>` + [[120, 820], [760, 880], [200, 1200], [820, 1230]].map(([x, y], i) => `<path d="M ${F1(x + Math.sin(t + i) * 10)} ${y} q 30 -12 60 0 q 30 12 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`).join('');
const roomV = () => `<rect width="${W}" height="1920" fill="${TU.room}"/>`;

window.SHORT = {
  words: ['ひなたぼっこ', '引っこめます', 'ぬぐ', '肋骨', '横に広がって', '一部', 'くっついています', 'はずれてしまいます', '骨そのもの'],
  capMax: 11,
  override: {
    // 1. 池の石の上でカメがひなたぼっこ → おどろくと、すっと引っこめる（→ 上の問い：こうらを ぬげるの？）
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cueE(1) + 0.1;
      let out = pondV(t) + sunRays(160, 580, t) + rock(540, 1030);
      const ts = mid(1, 0.12), tuck = eio(prog(t, ts + 0.5, 0.7));
      out += g(turtleSide(t, { tuck, blink: (t % 3.2) > 3.05 }), { x: 540, y: 1020 + Math.sin(prog(t, ts, 0.3) * Math.PI) * -14, s: 1.25 });
      out += g(text(0, 0, '！', { size: 130, w: 900, fill: C.red }), { x: 930, y: 640, o: win(t, ts, ts + 1.0, 0.15) });
      out += g(text(0, 0, 'すっ', { size: 84, w: 900, fill: C.ochre, extra: `stroke="${TU.sky}" stroke-width="14" paint-order="stroke"` }), { x: 900, y: 760, r: -8, o: win(t, ts + 0.6, cueE(1) + 0.3, 0.25) });
      [[930, 650, 120, 10], [150, 800, 100, -12], [790, 600, 90, 8]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${TU.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c2 + i * 0.3, 1e9, 0.3) });
      });
      out += head('いけの カメが ひなたぼっこ', t, c0 + 0.3, c1 - 0.1, TU.shellDk, 46);
      out += head('おどろくと すっと ひっこめる', t, c1, 1e9, C.ochre, 46);
      return out;
    },
    // 2. 人の胸をかこむ骨＝肋骨 → カメの肋骨は背中で横に広がる → 背中がわの甲羅の一部になる
    ribs(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = roomV();
      const HX = 540, HY = 900, hO = 1 - prog(t, c1 - 0.35, 0.35);
      if (hO > 0) {
        let h = pop(humanFront(t, { bones: prog(t, c0 + 1.2, 0.8) }), t, c0 + 0.2, HX, HY);
        h += g(ctext(200, 640, 'ひと', { size: 56, w: 900 }), { o: prog(t, c0 + 0.6, 0.3) });
        h += tag(HX + 108, HY - 60, 880, 640, 'ろっこつ', prog(t, mid(0, 0.6), 0.3), { col: TU.rib, size: 54 });
        h += g(`<path d="M ${HX + 30} ${HY - 190} Q ${HX + 190} ${HY - 200} ${HX + 176} ${HY - 40}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/><path d="M ${HX - 30} ${HY - 190} Q ${HX - 190} ${HY - 200} ${HX - 176} ${HY - 40}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/>`, { o: prog(t, mid(0, 0.55), 0.3) });
        out += g(h, { o: hO });
      }
      out += head('むねを かこむ ほね「ろっこつ」', t, mid(0, 0.5), c1 - 0.1, TU.rib, 44);
      // カメ（うえから）
      const TX = 540, TY = 860, tk = prog(t, c1 - 0.2, 0.5);
      if (tk > 0) {
        const rk = eio(prog(t, mid(1, 0.42), 2.6)), sh = prog(t, c2 + 0.4, 1.6);
        out += g(topBody() + `<ellipse rx="262" ry="198" fill="#eef2d6" stroke="${TU.shellDk}" stroke-width="6"/>` + topBones(rk) + topShell(sh * 0.55, sh), { x: TX, y: TY, s: 1.05, o: tk });
        out += g(ctext(TX, 1180, 'カメ（うえから）', { size: 46, w: 900 }), { o: tk });
        out += g(arrow2(TX - 40, TY - 60, TX - 40, TY - 190, C.red, 12) + arrow2(TX - 40, TY + 60, TX - 40, TY + 190, C.red, 12), { o: win(t, mid(1, 0.42), c2 - 0.2, 0.3) });
        out += head('ろっこつが よこに ひろがる', t, c1 + 0.2, c2 - 0.1, TU.rib, 46);
        out += head('せなかの こうらの いちぶに！', t, c2 + 0.2, 1e9, TU.shellDk, 46);
      }
      return out;
    },
    // 3. 甲羅の内がわに背骨と平たい肋骨がくっつく → ぬいだら骨まではずれる →（ぬげないね）→ 体の骨そのもの
    one(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = roomV();
      const TX = 540, TY = 860, S = 1.1;
      const see = eio(prog(t, c0 + 0.4, 1.2));
      const lift = eio(Math.min(prog(t, c1 + 0.8, 1.4), 1 - prog(t, cueE(1) + 0.2, 1.0)));
      out += g(topBody() + `<ellipse rx="258" ry="194" fill="#eef2d6" stroke="${TU.skinDk}" stroke-width="6"/>`, { x: TX, y: TY, s: S });
      const glow = win(t, c3 + 0.3, 1e9, 0.3);
      out += g((glow > 0 ? `<ellipse rx="286" ry="221" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 14" opacity="${F1(glow * (0.6 + 0.4 * Math.sin(t * 5)))}"/>` : '') + `<ellipse rx="262" ry="198" fill="#f7f4e4" opacity="${F1(lift)}"/>` + topBones(1) + topShell(lerp(1, 0.4, see), 1), { x: TX - lift * 150, y: TY - lift * 110, s: S, r: lift * -8 });
      out += tag(TX - 170 * S, TY, 250, 1190, 'せぼね', win(t, mid(0, 0.3), c1 - 0.2, 0.3), { col: TU.boneDk, size: 50 });
      out += tag(TX + 90 * S, TY - 120 * S, 760, 580, 'ひらたい ろっこつ', win(t, mid(0, 0.55), c1 - 0.2, 0.3), { col: TU.rib, size: 46 });
      out += head('せぼねと ろっこつが くっつく', t, c0 + 0.3, c1 - 0.1, TU.rib, 44);
      out += g(cross(TX + 120, TY + 40, 1.5), { o: win(t, c1 + 2.2, cueE(1) + 0.2, 0.25) });
      out += head('ぬいだら ほねまで はずれる', t, mid(1, 0.3), c3 - 0.1, C.red, 46);
      out += kidShow('K', t, 880, 1250, { s: 0.7, start: c2 - 1.0, n: 0, side: 'left', end: c3 + 0.6 });
      out += head('こうらは からだの ほね そのもの', t, c3 + 0.3, 1e9, TU.shellDk, 42);
      return out;
    },
  },
  outro(t) {
    let out = roomV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('こうらは からだの ほね', 74, C.ink), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(big('だから ぬげない！', 96, C.red), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 920);
    out += pop(g(turtleSide(t, { blink: (t % 2.4) > 2.25 }), { s: 0.62 }), t, 0.9, 540, 1200);
    return out;
  },
};
})();
