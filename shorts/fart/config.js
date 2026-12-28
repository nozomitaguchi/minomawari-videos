// おなら ショート：縦の画面（1080×1920）用に描いた場面。道具（からだ・さいきん・あわ・けむり・におい）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = '#f3efe6') => `<rect width="${W}" height="1920" fill="${col}"/>`;
const body = (inner, x, y, s) => g(inner, { x, y, s });

window.SHORT = {
  words: ['おなら', 'くさい', 'ガス', '飲みこんだ空気', '細菌', '大腸', '99パーセント以上', 'におい', '硫黄'],
  capMax: 11,
  override: {
    // 1. ぷう。おならが出た → どうして出る？ どうしてくさい？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), BX = 620, GY = 1200;
      let out = `<rect width="${W}" height="1920" fill="#fdf0d8"/><rect y="1130" width="${W}" height="790" fill="#e9d3ae"/><rect y="1130" width="${W}" height="10" fill="#d9bf92"/>`;
      const p1 = prog(t, c0 + 0.5, 0.5), dr = Math.min(Math.max(0, (t - c0 - 0.5) * 22), 150);
      if (p1 > 0) out += puff(BX - 190 - dr, 1010 - dr * 0.25, 78 * back(p1), FA.gas, 0.95) + puff(BX - 330 - dr, 930 - dr * 0.3, 46 * back(prog(t, c0 + 0.8, 0.5)), FA.gas, 0.9);
      out += burst(250, 700, 'ぷう', t, c0 + 0.6, { col: FA.gasD, size: 84, end: c1 + 0.1 });
      out += kidShow('B', t, BX, GY, { s: 1.0, start: 0.05, n: 0, bubble: false, enter: 'pop', eyes: t > c0 + 0.5 && t < c1 ? 'smile' : 'open' });
      out += head('おしりから おならが でた', t, c0 + 0.9, c1 - 0.1, FA.gasD);
      out += head('どうして でる？ どうして くさい？', t, c1 + 0.2, 1e9, C.redUi, 42);
      if (t > cueF(1, 0.5)) out += g(stink(BX - 330 - dr, 870, t, 1.3), { o: prog(t, cueF(1, 0.5), 0.3) });
      out += pop(bigQ(170), t, c1 + 0.5, 250, 690);
      return out;
    },
    // 2. おなかにたまったガスが出たもの → もとは2つ → 飲みこんだ空気 → 細菌が作るガス
    sources(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), PX = 290, PY = 900, PS = 0.85;
      const pl = (x, y) => [PX + x * PS, PY + y * PS];
      let out = bgV();
      let b = bodyPic(t, { mouth: t > c2 && t < c3 ? 'open' : 'smile' });
      const k0 = clamp((t - c0 - 0.4) / Math.max(1, cueE(0) - c0 - 1.0));
      let outN = 0;
      for (let i = 0; i < 9; i++) {
        const u = lerp(U_CO + 0.02 + i * 0.035, 1.0 + i * 0.03, eio(k0));
        if (u >= 1) { outN++; continue; }
        if (t > c0 + 0.2 && t < c1 + 0.5) { const [x, y] = along(u); b += bub(x + Math.sin(i * 2.1 + t * 3) * 4, y + Math.cos(i * 1.7 + t * 3) * 4, 12, i % 3 ? FA.gas : FA.air, prog(t, c0 + 0.2 + i * 0.05, 0.3) * (1 - prog(t, c1, 0.4))); }
      }
      if (t > c2) for (let i = 0; i < 5; i++) { const ph = ((t - c2) * 0.45 + i * 0.2) % 1, [x, y] = along(ph * U_ST); b += bub(x, y, 10, FA.air, Math.min(1, ph * 6, (1 - ph) * 6) * (t < c3 ? 1 : 0.75)); }
      if (t > c3) [[U_CO + 0.06, 0], [U_CO + 0.17, 1], [U_CO + 0.3, 2], [U_CE - 0.08, 3]].forEach(([u, i]) => {
        const [x, y] = along(u), a = prog(t, c3 + 0.3 + i * 0.25, 0.4), ph = ((t - c3) * 0.7 + i * 0.27) % 1;
        b += g(bug(t, i, 0.36), { x, y, s: Math.max(back(a), 0.001), o: a });
        if (a > 0.9) b += bub(x + (i % 2 ? 22 : -22), y - 8 - ph * 26, 5 + ph * 5, FA.gas, 1 - ph);
      });
      out += body(b, PX, PY, PS);
      // おなら（あしの あいだから みぎへ）
      const pf = outN / 9, [ex, ey] = pl(40, 300), fo = 1 - prog(t, c1 + 0.1, 0.4);
      out += puff(ex + 130 * pf, ey - 30 * pf, 60 * pf, FA.gas, 0.95 * fo);
      out += burst(700, 1100, 'ぷう', t, c0 + 0.4 + (cueE(0) - c0 - 1.0) * 0.8, { col: FA.gasD, size: 56, end: c1 + 0.2 });
      const [gx, gy] = pl(120, 50);
      out += tag(gx, gy, 760, 720, 'たまった ガス', win(t, c0 + 0.8, c1 + 0.1, 0.3), { size: 44, col: FA.gasD });
      out += head('おなかに たまった ガスが でる', t, c0 + 0.3, c1 - 0.1, FA.gasD, 44);
      out += head('ガスの もとは 2つ', t, c1 + 0.2, c2 - 0.1, C.accent, 50);
      const cardA = card(500, 290) + `<circle cx="0" cy="-66" r="62" fill="#e6f4fb"/>` + bub(-16, -56, 20, FA.air) + bub(18, -84, 13, FA.air) + bub(24, -44, 10, FA.air) +
        ctext(0, 42, '① のみこんだ', { size: 46, w: 900, fill: FA.airD }) + ctext(0, 100, 'くうき', { size: 46, w: 900, fill: FA.airD });
      const cardB = card(500, 290) + `<circle cx="0" cy="-66" r="62" fill="#fdeedd"/>` + g(bug(t, 1, 0.8), { x: -4, y: -56 }) + bub(34, -104, 12, FA.gas) + bub(-36, -108, 8, FA.gas) +
        ctext(0, 42, '② さいきんが', { size: 46, w: 900, fill: FA.gasD }) + ctext(0, 100, 'つくる ガス', { size: 46, w: 900, fill: FA.gasD });
      out += pop(cardA, t, c2 + 0.2, 790, 700) + pop(cardB, t, c3 + 0.2, 790, 1030);
      out += head('たべたり はなしたり する とき', t, c2 + 0.3, c3 - 0.1, FA.airD, 44);
      out += head('おなかの なかの さいきん', t, c3 + 0.3, 1e9, FA.gasD);
      return out;
    },
    // 3. 消化しきれなかったのこりが大腸へ → 大腸には細菌がすんでいる → のこりを分解してガスを作る
    bacteria(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), e0 = cueE(0), PX = 540, PY = 900, PS = 0.85;
      const pl = (x, y) => [PX + x * PS, PY + y * PS];
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.4, 0.4);
      if (aO > 0) {
        const k1 = clamp((t - c0 - 0.3) / (e0 - c0 - 0.5));
        const u = lerp(U_SI + 0.1, U_CO + 0.22, eio(k1));
        let b = bodyPic(t, { hl: u < U_CO ? 'si' : 'co' });
        const [fx, fy] = along(u);
        b += `<circle cx="${f1(fx)}" cy="${f1(fy)}" r="12" fill="${FA.food}" stroke="#7e5a3a" stroke-width="4"/>`;
        let a = body(b, PX, PY, PS);
        const [ix, iy] = pl(76, 60), [cx, cy] = pl(-120, 70);
        a += tag(ix, iy, 900, 640, 'しょうちょう', prog(t, c0 + 0.3, 0.3), { size: 40, col: '#c9774a' });
        a += tag(cx - 14, cy, 170, 760, 'だいちょう', prog(t, cueF(0, 0.5), 0.3), { size: 44, col: '#d9637a' });
        a += lab(880, 1060, 'たべものの のこり', prog(t, c0 + 0.5, 0.3), { size: 38, col: '#7e5a3a' });
        out += g(a, { o: aO });
        out += head('しょうかしきれない のこりが…', t, c0 + 0.3, cueF(0, 0.55), '#7e5a3a', 44);
        out += head('だいちょうへ すすむ', t, cueF(0, 0.55) + 0.1, c1 - 0.3, '#d9637a', 48);
      }
      const bO = prog(t, c1 - 0.2, 0.4);
      if (bO > 0) {
        const D2 = cueE(2) - c2;
        let b = `<rect x="60" y="540" width="960" height="700" rx="150" fill="${FA.gutD}"/><rect x="96" y="576" width="888" height="628" rx="120" fill="#fdeef0"/>`;
        b += lab(540, 548, 'だいちょうの なか', 1, { size: 38, col: '#d9637a' });
        const mk = prog(t, c2 + 0.2, 0.4), eat = clamp((t - c2 - 0.3) / (D2 + 1));
        [[250, 760, 0], [560, 700, 1], [830, 780, 2], [300, 1010, 3], [600, 960, 4], [850, 1040, 5]].forEach(([x, y, i]) => {
          b += g(`<rect x="-36" y="-17" width="72" height="34" rx="14" fill="${FA.food}" stroke="#7e5a3a" stroke-width="4"/>`, { x: x + 70, y: y + 44, s: lerp(1.1, 0.5, eat), o: prog(t, c1 - 0.1, 0.3) });
          b += pop(bug(t, i, 1.25, mk > 0.5 ? 1 : 0), t, c1 + 0.2 + i * 0.2, x, y);
          if (mk > 0) for (let j = 0; j < 2; j++) {
            const ph = ((t - c2) * 0.45 + i * 0.31 + j * 0.5) % 1;
            if (t - c2 - 0.2 < ph / 0.45) continue;
            b += bub(x + 34 - j * 64 + Math.sin(t * 2 + i + j) * 8, y - 44 - ph * 90, 12 + ph * 14, FA.gas, Math.min(1, ph * 5, (1 - ph) * 4));
          }
        });
        out += g(b, { o: bO });
        out += head('さいきんが いつも すんでいる', t, c1 + 0.2, c2 - 0.1, FA.bugD, 44);
        out += head('のこりを ぶんかいして ガスを つくる', t, c2 + 0.2, 1e9, FA.gasD, 40);
      }
      return out;
    },
    // 4. 99%以上は5つのガス → どれもにおいがない → くさいのは、ほんの少しまざる硫黄をふくむガス
    smell(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), D0 = cueE(0) - c0;
      let out = bgV(C.paper);
      const x0 = 103, y0 = 590, p = 46, nx = 20, ny = 10, sx = 12, sy = 5, px = x0 + sx * p, py = y0 + sy * p;
      const sm = prog(t, c2 + 0.5, 0.5);
      out += `<rect x="${x0 - 46}" y="${y0 - 46}" width="${(nx - 1) * p + 92}" height="${(ny - 1) * p + 92}" rx="40" fill="#fff" filter="url(#shadow)"/>`;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const n = j * nx + i, k = prog(t, 0.2 + rnd(n, 2) * 0.7, 0.3);
        if (k <= 0 || (i === sx && j === sy && sm > 0.5)) continue;
        const r5 = rnd(n, 5), gi = r5 < 0.45 ? 0 : r5 < 0.58 ? 1 : r5 < 0.74 ? 2 : r5 < 0.9 ? 3 : 4;
        out += `<circle cx="${x0 + i * p}" cy="${y0 + j * p}" r="${f1(16 * k)}" fill="${GAS5[gi][1]}" stroke="#8fb98a" stroke-width="2"/>`;
      }
      // 5つの ガス
      const lo = 1 - prog(t, c2 - 0.2, 0.3);
      const chip = (nm, col, w) => `<rect x="${-w / 2}" y="-34" width="${w}" height="68" rx="34" fill="#fff" stroke="#d9d2c0" stroke-width="4"/><circle cx="${-w / 2 + 40}" cy="0" r="18" fill="${col}" stroke="#8fb98a" stroke-width="3"/>` + text(-w / 2 + 70, 2, nm, { size: 38, w: 900, anchor: 'start' });
      const POS = [[190, 1120, 230], [450, 1120, 230], [330, 1206, 400], [710, 1120, 230], [760, 1206, 230]];
      if (lo > 0) GAS5.forEach(([nm, col], i) => {
        const st = c0 + 0.6 + (D0 - 0.8) * (0.4 + i * 0.11);
        out += g(pop(chip(nm, col, POS[i][2]), t, st, POS[i][0], POS[i][1]), { o: lo });
      });
      out += head('99パーセントいじょうは 5つの ガス', t, c0 + 0.3, c1 - 0.1, C.accent, 42);
      out += head('どれも においが ない', t, c1 + 0.3, c2 - 0.1, C.blueUi, 50);
      if (sm > 0) {
        const pu = 1 + Math.sin(t * 5) * 0.12;
        out += `<circle cx="${px}" cy="${py}" r="${f1(34 * pu)}" fill="none" stroke="${FA.smell}" stroke-width="6" opacity="${f2(sm * 0.8)}"/><circle cx="${px}" cy="${py}" r="${f1(19 * back(sm))}" fill="${FA.smell}" stroke="${FA.smellD}" stroke-width="3"/>`;
        out += g(stink(px, py - 40, t, 0.7), { o: sm });
        out += tag(px + 10, py + 22, 540, 1120, 'いおうを ふくむ ガス', prog(t, cueF(2, 0.5), 0.3), { size: 50, col: FA.smellD });
        out += g(ctext(540, 1210, 'ほんの すこしだけ まざる', { size: 42, w: 900, fill: FA.smellD }), { o: prog(t, cueF(2, 0.3), 0.3) });
      }
      out += head('くさいのは この ガスの せい', t, c2 + 0.3, 1e9, FA.smellD, 46);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#eef6dd');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ほんの すこしの', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('いおうの ガスの せい！', 78, FA.smellD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(puff(0, 20, 90) + puff(-170, 50, 50) + stink(0, -60, t, 1.1), t, 0.9, 580, 1110);
    return out;
  },
};
})();
