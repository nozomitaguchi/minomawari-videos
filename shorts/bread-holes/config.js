// パンの あな ショート：縦の画面（1080×1920）用に描いた場面。道具（しょくパン・フランスパン・あわ・ガス・イースト・とう・ボウル・かたの きじ・オーブン）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const kitchenV = () => `<rect width="${W}" height="1920" fill="${BR.wall}"/>` + [...Array(8)].map((_, i) => `<rect x="${i * 150 - 20}" y="0" width="56" height="1000" fill="${BR.wallD}" opacity="0.7"/>`).join('') +
  `<rect x="0" y="1000" width="${W}" height="920" fill="${BR.table}"/><rect x="0" y="1000" width="${W}" height="16" fill="#eccb9c"/>`;

window.SHORT = {
  words: ['小さな穴', '穴だらけ', '空気', '小さな泡', '穴のもと', '炭酸ガス', '風船', 'ふくらませて', '60度', '固まって', '穴として'],
  capMax: 11,
  override: {
    // 1. 食パンの切り口は穴がいっぱい。フランスパンも穴だらけ。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), SX = 290, FX = 790;
      let out = kitchenV();
      out += g(plate(220), { x: SX, y: 1040 }) + pop(shokupan(360, { seed: 7 }), t, 0.2, SX, 845);
      out += g(ctext(SX, 1130, 'しょくパン', { size: 42, w: 900, fill: BR.crustD }), { o: prog(t, c0 + 0.3, 0.3) });
      // おおきく みる
      const lO = win(t, cueF(0, 0.35), c1 - 0.15, 0.3);
      if (lO > 0) {
        const ps = scatter('vzoom', 40, (x, y, r) => Math.hypot(x, y) < 200 - r * 0.2, 13, 32, 9, 7, -205, -205, 410, 410);
        out += dotLine(SX + 120, 780, FX - 150, 720, lO);
        out += `<circle cx="${SX + 80}" cy="800" r="44" fill="none" stroke="${C.blueUi}" stroke-width="7" opacity="${f1(lO)}"/>`;
        out += lensWin('vhk1', FX, 700, 180, g(holesSvg(ps), { x: FX, y: 700 }), lO, BR.crumb);
        out += head('ちいさな あなが いっぱい', t, cueF(0, 0.5), c1 - 0.15, C.blueUi);
      }
      // フランスパン
      out += g(plate(210), { x: FX, y: 1040, o: prog(t, c1 - 0.1, 0.3) }) + pop(baguette(185, 142, { seed: 5 }), t, c1, FX, 880);
      out += g(ctext(FX, 1130, 'フランスパン', { size: 42, w: 900, fill: BR.crustD }), { o: prog(t, c1 + 0.3, 0.3) });
      out += head('こっちも あなだらけ', t, cueF(1, 0.4), c2 - 0.1, C.blueUi);
      out += head('どうして あなが あるの？', t, c2 + 0.3, 1e9, C.redUi, 48);
      out += pop(bigQ(150), t, cueF(2, 0.4), 540, 640);
      return out;
    },
    // 2. こねると、まわりの空気がまきこまれて小さな泡に。これが穴のもと。こねたあとは新しい空気は入らない
    knead(t) {
      const c0 = cue(0), c1 = cue(1), BX = 540, BY = 720, S = 1.3;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const Tstop = cueF(1, 0.42), kn = 1 - prog(t, Tstop, 0.5), sq = Math.sin(t * 5) * kn;
      const DY = 138, rx = 232 + 12 * sq, ry = 118 - 9 * sq;
      let b = bowlBack(560) + `<ellipse cx="0" cy="${DY}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="5"/>`;
      const NB = 14, bub = [];
      for (let i = 0; i < NB; i++) {
        const st = c0 + 0.9 + i * 0.25, a = (i / NB) * Math.PI * 2 + rnd(i, 5) * 0.8, rr = 0.25 + rnd(i, 6) * 0.55;
        const x = Math.cos(a) * rx * rr, y = DY + Math.sin(a) * ry * rr * 0.9;
        bub.push([x, y]); b += airB(x, y, (9 + rnd(i, 7) * 6) * back(prog(t, st, 0.3)));
      }
      const hi = win(t, c1 + 0.1, Tstop + 0.4, 0.3);
      if (hi > 0) bub.slice(0, 5).forEach(([x, y], i) => { b += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(28 + Math.sin(t * 6 + i) * 3)}" fill="none" stroke="${C.red}" stroke-width="5" opacity="${f1(hi)}"/>`; });
      b += bowlFront(560);
      out += g(b, { x: BX, y: BY, s: S });
      out += g(ctext(0, 0, 'こねこね', { size: 58, w: 900, fill: C.accent, extra: `stroke="#fff" stroke-width="10" paint-order="stroke"` }), { x: BX + Math.sin(t * 5) * 6, y: BY - 70, o: kn * prog(t, 0.3, 0.3), r: -4 });
      // まわりの くうきが まきこまれる
      const aO = win(t, c0 + 0.2, c1 - 0.1, 0.3), AR = '#6fb2d0';
      if (aO > 0) {
        for (let i = 0; i < NB; i++) {
          const st = c0 + 0.3 + i * 0.25, k = prog(t, st, 0.7); if (k <= 0 || k >= 1) continue;
          const L = i % 2 === 0, [tx, ty] = bub[i], ex = BX + tx * S, ey = BY + ty * S;
          const x = lerp(L ? 60 : 1020, ex, eio(k)), y = lerp(L ? 820 : 600, ey, eio(k)) - Math.sin(k * Math.PI) * 60;
          out += airB(x, y, 14, Math.min(1, (1 - k) * 4));
        }
        out += g(ctext(170, 900, 'くうき', { size: 40, w: 900, fill: AR }) + ctext(910, 680, 'くうき', { size: 40, w: 900, fill: AR }), { o: aO });
      }
      out += head('まわりの くうきが まきこまれる', t, c0 + 0.4, c1 - 0.1, C.blueUi, 42);
      out += head('これが、あなの もと', t, c1 + 0.2, Tstop + 0.2, C.red, 50);
      // こねた あとは、もう はいらない
      const nO = prog(t, Tstop + 0.4, 0.4);
      if (nO > 0) {
        for (let i = 0; i < 3; i++) {
          const k = mod((t - Tstop) * 0.55 + i / 3, 1), bb = k < 0.5 ? k * 2 : (1 - k) * 2;
          out += airB(BX + (i - 1) * 170, lerp(560, BY + 20, eo(bb)), 14, nO * Math.min(1, bb * 4));
        }
        out += g(batsu(52), { x: BX, y: BY - 40, o: nO, s: lerp(1.5, 1, eo(nO)) });
        out += head('あたらしい くうきは、もう はいらない', t, Tstop + 0.4, 1e9, C.red, 40);
      }
      return out;
    },
    // 3. イーストは糖を食べて炭酸ガスを出す → グルテンの膜がのびて泡は風船のようにふくらむ → 穴をあけるのではなく泡をふくらませていた
    yeast(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), YX = 230, YY = 650, CX = 700, CY = 780;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += `<rect x="50" y="520" width="980" height="720" rx="46" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="6"/>`;
      out += g(ctext(170, 560, 'きじの なか', { size: 32, w: 900, fill: BR.gluten }), { o: prog(t, 0.3, 0.3) });
      // とうを たべる
      const E0 = cueF(0, 0.55), eat = t > c0 + 0.6 && t < E0 + 0.8 ? 1 : 0;
      for (let i = 0; i < 4; i++) {
        const st = c0 + 0.5 + i * 0.5, k = prog(t, st, 0.9);
        if (k > 0 && k < 1) out += g(sugarCube(1.25), { x: lerp(120 + i * 40, YX, eio(k)), y: lerp(1100 - (i % 2) * 50, YY + 30, eio(k)), o: 1 - prog(k, 0.85, 0.15), r: k * 90 });
      }
      out += g(ctext(240, 1170, 'とう（あまい もの）', { size: 34, w: 900, fill: C.ochre }), { o: win(t, c0 + 0.3, E0 + 0.6, 0.3) });
      out += pop(yeastCell(76, t, { munch: eat }), t, 0.2, YX, YY);
      out += g(ctext(YX, 780, 'イースト', { size: 40, w: 900, fill: BR.yeastD }), { o: prog(t, 0.5, 0.3) });
      // ふうせんの ように ふくらむ
      const gk = eio(prog(t, c1 + 0.3, cueE(1) - c1)), R = lerp(80, 220, gk) + Math.sin(t * 3) * 2;
      out += `<circle cx="${CX}" cy="${CY}" r="${f1(R)}" fill="#fff"/><circle cx="${CX}" cy="${CY}" r="${f1(R)}" fill="none" stroke="${BR.gluten}" stroke-width="${f1(lerp(20, 10, gk))}"/>`;
      out += `<path d="M ${f1(CX - R * 0.62)} ${f1(CY - R * 0.3)} A ${f1(R * 0.7)} ${f1(R * 0.7)} 0 0 1 ${f1(CX - R * 0.2)} ${f1(CY - R * 0.66)}" fill="none" stroke="#e4e4dc" stroke-width="10" stroke-linecap="round"/>`;
      const ND = 28;
      for (let i = 0; i < ND; i++) {
        const st = E0 + i * 0.36, k = prog(t, st, 1.3); if (k <= 0) continue;
        const an = i * 2.4, rr = (0.15 + rnd(i, 51) * 0.62) * (R - 26), ex = CX + Math.cos(an + t * 0.25) * rr, ey = CY + Math.sin(an + t * 0.25) * rr;
        out += gasDot(lerp(YX + 70, ex, eio(k)), lerp(YY - 20, ey, eio(k)) - Math.sin(k * Math.PI) * 40, 12);
      }
      out += g(ctext(YX + 40, 870, 'たんさんガス', { size: 36, w: 900, fill: BR.co2 }), { o: win(t, E0 + 0.2, c1 + 0.4, 0.3) });
      const pO = win(t, cueF(1, 0.45), c2 - 0.2, 0.3);
      if (pO > 0) [0, 90, 180, 270].forEach(d => { const r0 = R * 0.52, r1 = R * 0.86, an = (d + 45) * Math.PI / 180; out += g(arrow2(CX + Math.cos(an) * r0, CY + Math.sin(an) * r0, CX + Math.cos(an) * r1, CY + Math.sin(an) * r1, C.ochre, 9), { o: pO }); });
      out += tag(CX + R * 0.6, CY - R * 0.8, 880, 600, 'グルテンの まく', prog(t, c1 + 0.6, 0.3), { size: 38, col: BR.gluten });
      out += head('イーストが とうを たべて ガスを だす', t, c0 + 0.4, c1 - 0.1, BR.yeastD, 40);
      out += head('ふうせんの ように ふくらむ', t, cueF(1, 0.4), c2 - 0.1, C.accent, 46);
      // イーストは あなを あけない
      const r1 = prog(t, c2 + 0.3, 0.3), r2 = prog(t, cueF(2, 0.5), 0.3);
      out += g(g(batsu(30), { x: 110, y: 1070 }) + text(160, 1072, 'あなを あける', { size: 42, w: 900, anchor: 'start', fill: C.red }), { o: r1 });
      out += g(g(okIcon(), { x: 110, y: 1170, s: 1.25 }) + text(160, 1172, 'あわを ふくらませる', { size: 42, w: 900, anchor: 'start', fill: C.accent }), { o: r2 });
      return out;
    },
    // 4. 60度をこえると、でんぷんが固まって、スポンジのように → ガスがぬけても、泡の形が穴としてのこる
    oven(t) {
      const c0 = cue(0), c1 = cue(1), OX = 110, OY = 520, OW = 560, OH = 500, TX = 880, LX = 540, LY = 1140, LR = 120;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const Tset = cueF(0, 0.45), glow = prog(t, 0.3, 1.2), rise = eio(prog(t, 0.4, Tset)), set = prog(t, Tset, 1.6), out_ = prog(t, c1 + 0.2, 2.4);
      let ov = ovenBox(OW, OH, glow);
      ov += g(tinDough(300, 170, lerp(150, 220, rise), { dome: lerp(20, 40, rise), bk: lerp(0.75, 0.95, rise), set, crust: prog(t, Tset, 3), n: 14, wob: 1 - set, t }), { x: OW / 2, y: OH - 150 });
      ov += `<rect x="40" y="46" width="${OW - 80}" height="${OH - 150}" rx="16" fill="#ffb26b" opacity="${f1(glow * 0.12)}"/><rect x="40" y="46" width="${OW - 80}" height="${OH - 150}" rx="16" fill="none" stroke="#2f2d28" stroke-width="10"/>`;
      out += g(ov, { x: OX, y: OY });
      // おんどけい
      const TT = 560, TB = 900, lvl = lerp(0.3, 0.95, prog(t, 0.3, Tset - 0.3 + (Tset - 0.3) * 0.4)), y60 = TB - 0.6 * (TB - TT), yl = TB - lvl * (TB - TT), over = lvl >= 0.6;
      let th = `<rect x="${TX - 20}" y="${TT - 24}" width="40" height="${TB - TT + 50}" rx="20" fill="#fff" stroke="#8f979f" stroke-width="6"/><circle cx="${TX}" cy="${TB + 44}" r="38" fill="${C.red}" stroke="#8f979f" stroke-width="6"/>`;
      th += `<rect x="${TX - 10}" y="${f1(yl)}" width="20" height="${f1(TB + 30 - yl)}" rx="8" fill="${C.red}"/><line x1="${TX - 34}" y1="${y60}" x2="${TX + 34}" y2="${y60}" stroke="${over ? C.red : C.ink}" stroke-width="7" stroke-linecap="round"/>`;
      th += ctext(TX - 100, y60, '60ど', { size: over ? 48 : 40, w: 900, fill: over ? C.red : C.ink });
      out += g(th, { o: prog(t, 0.6, 0.4) });
      out += g(ctext(TX, 1010, 'きじの おんど', { size: 30, w: 900, fill: C.muted }), { o: prog(t, 0.6, 0.4) });
      // まるい まど：あわ → かたまって、ガスが ぬけても あなが のこる
      const lO = prog(t, cueF(0, 0.6), 0.4);
      if (lO > 0) {
        const ps = scatter('vovenlens', 9, (x, y, r) => Math.hypot(x, y) < LR - r * 0.5, 22, 36, 17, 10, -LR, -LR, LR * 2, LR * 2, 1.2);
        let q = '';
        ps.forEach((p, i) => {
          const wob = (1 - set) * Math.sin(t * 4 + i * 1.3), r = p.r * (1 + wob * 0.07), x = LX + p.x + wob * 3, y = LY + p.y;
          q += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${mix('#ffffff', BR.hole, set * 0.75)}" stroke="${mix(BR.airL, BR.holeD, set)}" stroke-width="${f1(lerp(4, 6, set))}"/>`;
          for (let j = 0; j < 2; j++) { const kk = clamp(out_ * 1.6 - (i * 2 + j) % 7 * 0.08), a = i * 1.7 + j * 2.1 + t * 0.8 * (1 - kk); q += gasDot(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45 - kk * 200, 8, 1 - kk); }
        });
        out += dotLine(OX + OW / 2, OY + OH - 160, LX, LY - LR - 8, lO * 0.9);
        out += lensWin('vov1', LX, LY, LR, q, lO, mix(BR.dough, BR.crumb, set));
        out += g(ctext(LX + 300, LY, set < 0.5 ? 'やわらかい' : 'スポンジの よう', { size: 36, w: 900, fill: set < 0.5 ? BR.gluten : C.accent }), { o: lO });
      }
      out += head('60どを こえると、でんぷんが かたまる', t, cueF(0, 0.25), c1 - 0.1, C.red, 40);
      out += head('ガスが ぬけても、あなは のこる', t, c1 + 0.2, 1e9, C.accent, 44);
      return out;
    },
  },
  outro(t) {
    let out = kitchenV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('こねる ときの くうきの あわ', 64, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('イーストが ふくらませた！', 70, BR.crustD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += g(plate(200), { x: 540, y: 1170, o: prog(t, 0.8, 0.3) }) + pop(shokupan(240, { seed: 12 }), t, 0.9, 540, 1040);
    return out;
  },
};
})();
