// はなくそ ショート：縦の画面（1080×1920）用に描いた場面。道具（顔・ゴミのつぶ・鼻の中の絵・鼻くそ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cf = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${NC.room}"/>`;
// 鼻の中の絵（本編の よこ長の絵の、入り口がわ 1000 だけを 縦の画面に置く）。extra は 絵と同じ座標で かさねるもの
const TX = -520, TY = 370;
const tun = (t, opts, extra = '') =>
  `<rect x="40" y="560" width="1000" height="580" rx="36" fill="${NC.cav}" filter="url(#shadow)"/>` +
  `<clipPath id="vtc"><rect x="40" y="560" width="1000" height="580" rx="36"/></clipPath><g clip-path="url(#vtc)"><g transform="translate(${TX} ${TY})">${tunnel(t, opts)}</g></g>` +
  `<rect x="40" y="560" width="1000" height="580" rx="36" fill="none" stroke="#fff" stroke-width="10"/><g transform="translate(${TX} ${TY})">${extra}</g>`;
const qm = (x, y, sz, r, o) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${NC.room}" stroke-width="16" paint-order="stroke"` }), { x, y, r, o });

window.SHORT = {
  words: ['鼻くそ', '何で', '小さなゴミ', '鼻毛', '大きめのゴミ', 'すりぬけて', 'ねばねばの鼻水', '鼻の中に残る', 'かわいて固まった', 'たまりやすく'],
  capMax: 11,
  override: {
    // 1. 鼻の中に いつのまにか できている 鼻くそ → 何でできている？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), FX = 300, FY = 760, FS = 1.1, LX = 740, LY = 960, R = 215;
      let out = bgV() + `<rect y="1180" width="${W}" height="740" fill="${NC.floor}"/><rect y="1172" width="${W}" height="12" fill="#d9b98a"/>`;
      out += pop(g(kidFace(t, { boog: prog(t, c0 + 0.4, 0.5), mouth: t > c1 ? 'flat' : 'smile' }), { s: FS }), t, 0.1, FX, FY);
      const lk = prog(t, c0 + 1.2, 0.6);
      if (lk > 0) {
        out += g(`<path d="M ${FX + 14} ${FY + 50} L ${LX - R * 0.6} ${LY - R * 0.8} M ${FX + 14} ${FY + 54} L ${LX - R * 0.95} ${LY + R * 0.3}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
        out += g(`<circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/>` + g(boogerPic(1.5, 1), { r: Math.sin(t * 1.3) * 3 }), { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
        out += pop(badge('はなくそ', { fill: NC.boogDk, size: 46 }), t, c0 + 2.0, LX, LY - R - 50);
      }
      out += head('いつのまにか できている', t, c0 + 0.4, c1 - 0.1, C.blueUi);
      out += head('なにで できている？', t, c1 + 0.2, 1e9, C.redUi, 50);
      [[160, 1050, 120, -12], [930, 640, 130, 10]].forEach(([x, y, sz, r], i) => { out += qm(x, y + Math.sin(t * 3 + i) * 6, sz, r, prog(t, c1 + 0.5 + i * 0.4, 0.3)); });
      return out;
    },
    // 2. 空気には、ほこりや花粉、細菌など、小さなゴミがまじっている
    air(t) {
      const c0 = cue(0), FX = 190, FY = 720, FS = 0.72, NX = FX, NY = FY + 44 * FS, LX = 640, LY = 880, R = 270;
      let out = bgV();
      out += pop(g(kidFace(t, {}), { s: FS }), t, 0.1, FX, FY);
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.55 + i / 8) % 1, sd = i % 2 ? 1 : -1, sx = NX + sd * (90 + (i % 4) * 22), sy = NY + 150 + (i % 3) * 24;
        const x = lerp(sx, NX + sd * 8, eio(f)), y = lerp(sy, NY + 6, eo(f));
        out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(11 * (1 - f * 0.6))}" fill="#6fb8d8" opacity="${prog(t, 0.3, 0.5) * Math.sin(f * Math.PI)}"/>`;
      }
      const lk = prog(t, c0 + 0.2, 0.6);
      out += g(`<path d="M ${NX + 100} ${NY + 150} L ${LX - R * 0.9} ${LY - R * 0.4} M ${NX + 100} ${NY + 160} L ${LX - R * 0.75} ${LY + R * 0.66}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      let b = `<circle r="${R}" fill="#eaf5fa" stroke="${C.blueUi}" stroke-width="16"/>`;
      const ST = { dust: cf(0, 0.22), pollen: cf(0, 0.38), germ: cf(0, 0.54) };
      AIRP.forEach(([ty, px, py], i) => {
        const k = prog(t, ST[ty] + (i / 3 | 0) * 0.1, 0.4); if (k <= 0) return;
        b += g(PART[ty](0, 0, ty === 'germ' ? 16 : ty === 'dust' ? 23 : 20, 1, t * 14 + i * 40), { x: px + Math.sin(t * 0.8 + i * 1.7) * 14, y: py + Math.cos(t * 0.7 + i * 2.1) * 12, s: Math.max(back(k), 0.001) });
      });
      out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('くうきを おおきく みると', { fill: C.blueUi, size: 34 }), t, c0 + 0.5, LX, LY - R - 40);
      [['dust', 'ほこり', NC.dustDk, 210], ['pollen', 'かふん', NC.pollenDk, 540], ['germ', 'さいきん', NC.germDk, 880]].forEach(([ty, s, col, x]) => {
        const w = tw(s, 44, 900) + 120;
        out += pop(`<rect x="${-w / 2}" y="-40" width="${w}" height="80" rx="40" fill="#fff" stroke="${col}" stroke-width="4"/>` + PART[ty](-w / 2 + 44, 0, 17) + text(-w / 2 + 80, 2, s, { size: 44, w: 900, fill: col, anchor: 'start' }), t, ST[ty] + 0.2, x, 1200);
      });
      out += head('くうきには ちいさな ゴミ', t, c0 + 0.3, 1e9, NC.dustDk);
      return out;
    },
    // 3. 鼻の入り口の鼻毛が 大きめのゴミを からめとる → とても小さなゴミは すりぬける
    hair(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const hg = hairGeo(2, t), [hx, hy] = hairPt(hg, 0.5);
      out += tun(t, { mucus: 0.3, gloss: 0, inner: smallParts(t, c2), over: bigParts(t, c1) },
        tag(hx, hy, 1160, 480, 'はなげ', win(t, c0 + 0.8, c1 + 0.6, 0.3), { col: NC.hair, size: 56 }));
      out += head('はなの いりぐちに はなげ', t, c0 + 0.3, c1 - 0.1, NC.hair);
      out += head('おおきめの ゴミを からめとる', t, c1 + 0.4, c2 - 0.1, C.blueUi, 44);
      out += head('ちいさな ゴミは すりぬける', t, c2 + 0.4, 1e9, C.redUi);
      out += pop(badge('くうきの フィルター', { fill: C.ochre, size: 44 }), t, cf(1, 0.6), 540, 1200, { end: c2 });
      return out;
    },
    // 4. すりぬけたゴミは ねばねばの鼻水が つかまえる → 鼻の外へ流れ出たり、くしゃみで飛んだり
    mucus(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.2, 0.4);
      if (aO > 0) {
        const mk = 0.3 + 0.7 * eio(prog(t, c0 + 0.4, 1.4)), th = 12 + 44 * mk;
        let ex = tag(1330, WB - 12, 1280, 400, 'ねばねばの はなみず', prog(t, c0 + 0.6, 0.3), { col: C.blueUi, size: 44 });
        [[1, 0.4], [3, 1.0]].forEach(([i, dl]) => {
          const [, px, py] = SMALL[i], top = py < (WT + WB) / 2;
          ex += pop(text(0, 0, 'ぺたっ', { size: 44, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="10" paint-order="stroke"` }), t, c0 + 1.6 + dl + 0.6, px + 40, top ? WT + th + 56 : WB - th - 56);
        });
        out += g(tun(t, { mucus: mk, gloss: 1, hi: win(t, c0 + 0.4, c1 - 0.4, 0.3), inner: smallParts(t, -1e9, c0 + 1.4, th), over: bigParts(t) }, ex), { o: aO });
      }
      out += head('はなみずが ゴミを つかまえる', t, c0 + 0.3, c1 - 0.1, C.blueUi, 44);
      if (t > c1 - 0.2) {
        const m0 = c1 + 0.4, m1 = cf(1, 0.55);
        out += pop(g(card(440, 290) + g(kidFace(t, { drip: prog(t, m0 + 0.2, 1.0) }), { y: -40, s: 0.6 }) + text(0, 108, 'そとへ ながれでる', { size: 38, w: 900, fill: C.blueUi }), { s: 1.1 }), t, m0, 280, 850);
        let sn = '';
        for (let i = 0; i < 9; i++) { const f = (t * 1.1 + i / 9) % 1, a = 0.5 + (i % 5) * 0.14; sn += `<circle cx="${F1(14 + Math.cos(a) * f * 120)}" cy="${F1(-10 + Math.sin(a) * f * 90)}" r="${F1(5 + (i % 3) * 2)}" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="2.5" opacity="${1 - f}"/>`; }
        out += pop(g(card(440, 290) + g(kidFace(t, { eyes: 'closed', mouth: 'o' }), { x: -40, y: -40, s: 0.6 }) + sn + text(0, 108, 'くしゃみで とぶ', { size: 38, w: 900, fill: C.blueUi }), { s: 1.1 }), t, m1, 800, 850);
        out += head('ゴミを つつんだ はなみずは…', t, c1 + 0.2, 1e9, C.blueUi, 44);
      }
      return out;
    },
    // 5. 鼻の中に残る鼻水 → かわいて固まったものが鼻くそ → 空気がかわいていると たまりやすい
    dry(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const aO = 1 - prog(t, c2 - 0.3, 0.4);
      if (aO > 0) {
        const BX = PN.x + 520, BY = WB - 52, dk = eio(prog(t, c1 + 0.2, 2.2));
        let inn = g(boogerPic(lerp(1.5, 1.15, dk), dk), { x: BX, y: BY + 14 * dk });
        const ev = win(t, c1 + 0.2, c1 + 2.6, 0.4);
        if (ev > 0) for (let i = 0; i < 8; i++) { const f = (t * 0.6 + i / 8) % 1; inn += `<circle cx="${F1(BX - 100 + i * 28 + Math.sin(f * 6 + i) * 10)}" cy="${F1(BY - 70 - f * 150)}" r="${F1(8 * (1 - f * 0.5))}" fill="#8fd3f2" opacity="${ev * (1 - f)}"/>`; }
        const ex = tag(BX + 60, BY - 50, 1240, 420, 'のこった はなみず', win(t, c0 + 1.0, c1 + 0.4, 0.3), { col: C.blueUi, size: 46 }) +
          tag(BX + 50, BY - 30, 1240, 420, 'はなくそ', prog(t, c1 + 2.2, 0.3), { col: NC.boogDk, size: 60 });
        out += g(tun(t, { mucus: 0.3, gloss: 1, air: 0.6, inner: inn, over: bigParts(t) }, ex), { o: aO });
      }
      out += head('はなの なかに のこる はなみず', t, c0 + 0.3, c1 - 0.1, C.blueUi, 44);
      out += head('かわいて かたまると…', t, c1 + 0.3, c2 - 0.1, NC.boogDk);
      const bO = prog(t, c2 - 0.1, 0.4);
      if (bO > 0) {
        const dk = eio(prog(t, cf(2, 0.35), 2.2));
        let q = card(860, 600) + g(boogerPic(lerp(2.0, 1.6, dk), dk), { y: 30 });
        const ev = win(t, c2 + 0.5, cf(2, 0.35) + 2.6, 0.4);
        for (let i = 0; i < 8; i++) { const f = (t * 0.6 + i / 8) % 1; q += `<circle cx="${F1(-130 + i * 37 + Math.sin(f * 6 + i) * 10)}" cy="${F1(-80 - f * 130)}" r="${F1(10 * (1 - f * 0.5))}" fill="#8fd3f2" opacity="${ev * (1 - f)}"/>`; }
        q += g(text(0, 0, 'すいぶんが とぶ', { size: 40, w: 900, fill: C.blueUi }), { x: 0, y: -250, o: win(t, c2 + 0.8, cf(2, 0.35) + 2.6, 0.3) });
        out += g(g(q, { x: 540, y: 860 }), { o: bO });
        out += head('くうきが かわいて いると…', t, c2 + 0.3, 1e9, C.ochre);
        out += pop(badge('はなくそが たまりやすい', { fill: NC.boogDk, size: 46 }), t, cf(2, 0.62), 540, 1100);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ゴミを つつんだ はなみずが', 70, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('かわいた もの！', 92, NC.boogDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(boogerPic(1.3, 1), t, 0.9, 540, 1100);
    return out;
  },
};
})();
