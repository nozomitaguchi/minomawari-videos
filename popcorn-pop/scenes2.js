// 1. つかみ：なべの中で、つぶがポンッとはじける
const HK = Array.from({ length: 17 }, (_, i) => ({ x: 430 + i * 39 + (rnd(i, 21) - 0.5) * 10, ord: 0, fy: 650 - rnd(i, 22) * 150, rot: rnd(i, 23) * 360 }));
[...HK.keys()].sort((a, b) => rnd(a, 24) - rnd(b, 24)).forEach((i, k) => { HK[i].ord = k; });
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fbf1dc"/><rect x="0" y="790" width="1920" height="290" fill="#d9cdb8"/>` + topBadge();
    const CXP = 740, tHeat = cue(1), t0 = cue(1) + 2.2, step = Math.max(0.25, (cueE(1) - t0 + 1.2) / 17);
    // こんろと火
    out += `<rect x="${CXP - 470}" y="790" width="940" height="34" rx="8" fill="#58616b"/>`;
    if (t > tHeat - 0.3) out += g(flames(CXP - 300, CXP + 300, 770, t, 7, 0.62), { o: prog(t, tHeat - 0.3, 0.5) });
    // つぶ
    let lidHop = 0, pons = '';
    let ks = '';
    HK.forEach((k, i) => {
      const tp = t0 + k.ord * step, a = t - tp;
      if (a < 0) { const sh = t > tHeat ? Math.sin(t * 30 + i) * 1.5 * prog(t, tHeat, 2) : 0; ks += g(kernel(), { x: k.x + sh, y: 668, s: 0.42, r: (i % 2 ? 80 : -70) + i * 9 }); return; }
      const u = clamp(a / 0.7), hop = Math.sin(u * Math.PI) * (110 + 70 * rnd(i, 25)), y = lerp(650, k.fy, eo(u)) - hop;
      ks += g(popped({}), { x: k.x + (rnd(i, 26) - 0.5) * 60 * eo(u), y, s: 0.36 * Math.max(back(clamp(a / 0.25)), 0.3), r: k.rot + a * 200 * (1 - u) });
      if (a < 0.25) lidHop = Math.max(lidHop, Math.sin(a / 0.25 * Math.PI) * 10);
      if (k.ord % 3 === 0 && a < 0.7) pons += ponText(k.x + 40, 300 - (k.ord % 2) * 40, a / 0.7, 64);
    });
    // なべ（中が見える）
    out += `<rect x="${CXP - 400}" y="430" width="800" height="270" rx="18" fill="#eef5f8" fill-opacity="0.6" stroke="${PC.pot}" stroke-width="10"/>`;
    out += ks;
    out += `<rect x="${CXP - 410}" y="696" width="820" height="30" rx="10" fill="${PC.potDark}"/>`;
    out += `<rect x="${CXP - 480}" y="470" width="84" height="26" rx="12" fill="${PC.potDark}"/><rect x="${CXP + 396}" y="470" width="84" height="26" rx="12" fill="${PC.potDark}"/>`;
    out += g(`<path d="M ${-420} 0 Q 0 -150 420 0 Z" fill="#dfeef7" fill-opacity="0.55" stroke="${PC.pot}" stroke-width="10" stroke-linejoin="round"/><rect x="-36" y="-104" width="72" height="30" rx="12" fill="${PC.potDark}"/>`, { x: CXP, y: 430 - lidHop });
    out += pons;
    out += pop(badge('とうもろこしの つぶ', { fill: C.ochre, size: 44 }), t, cue(0) + 0.8, CXP, 240, { end: cue(1) + 0.2 });
    out += kidShow('S', t, 1740, 850, { s: 0.55, start: cue(2) - 1.4, n: 0, side: 'left', look: [-7, -2], end: cue(3) + 0.2 });
    const cO = win(t, cue(3) + 0.3, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const q = 'かたい つぶが、どうして ポンッと はじけるの？', sz = fit(q, 1180, 58);
      out += g(card(1320, 150) + ctext(0, 4, q, { size: sz, w: 900 }), { x: 960, y: 200 - (1 - eo(prog(t, cue(3) + 0.3, 0.5))) * 30, o: cO });
    }
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#c77d14">ポップコーン</tspan>は、</text>`, { x: 960, y: 400, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="110" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="#e8541e">ポンッ</tspan>と はじけるの？</text>`, { x: 960, y: 570, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(g(kernel(), { x: -190, s: 1.0 }) + `<path d="M -70 0 L 40 0 M 14 -24 L 40 0 L 14 24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(popped({}), { x: 190, s: 1.0 }), t, tt0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'つぶが、あぶらを すって ふくらむ'], ['②', 'なかの みずが ゆげに なって、なかから おす'], ['③', 'かわが ねつで ちぢんで、なかみを おしだす']];
    const sz = Math.min(...opts.map(([, s]) => fit(s, 1040, 50, 700)));
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-610" y="-76" width="1220" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1200, 132) +
        `<circle cx="-520" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-520, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-456, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 760, 390 + i * 168);
    });
    out += kidShow('B', t, 1690, 850, { s: 0.68, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1690, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. つぶの中には水。かたい皮がとじこめている
SCENES.push({
  id: 'water',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const KX = 560, KY = 480, KS = 4.6;
    const hi = win(t, cue(2), 99, 0.4) * (0.7 + 0.3 * Math.sin(t * 5));
    out += g(kernelCut(t, { drops: prog(t, cue(0) + 0.8, 1.6), heat: 0.12 * prog(t, cue(2) + 1, 1), hi }), { x: KX, y: KY, s: KS });
    out += pop(badge('つぶを きった ところ', { fill: C.ochre, size: 38 }), t, 0.3, KX, 150, { end: cue(2) - 0.2 });
    // 水のラベル
    const wl = prog(t, cue(0) + 2.2, 0.4);
    if (wl > 0) out += g(`<path d="M ${KX + 70} ${KY - 30} L ${KX + 330} ${KY - 150}" stroke="${PC.water}" stroke-width="6" stroke-linecap="round"/><circle cx="${KX + 70}" cy="${KY - 30}" r="9" fill="${PC.water}"/>`, { o: wl }) + pop(badge('みず', { fill: PC.water, size: 52, pad: 40 }), t, cue(0) + 2.2, KX + 410, KY - 170);
    // 重さのうち 13〜14.5%
    const bO = win(t, cue(1) - 0.1, cue(2) - 0.1, 0.4);
    if (bO > 0) {
      const BX = 1050, BY = 560, BW = 720, wk = eo(prog(t, cue(1) + 0.6, 1.2));
      let b = text(BX, BY - 80, 'つぶの おもさ', { size: 42, w: 900, anchor: 'start' });
      b += `<rect x="${BX}" y="${BY - 40}" width="${BW}" height="80" rx="16" fill="${PC.in}" stroke="${PC.skinDark}" stroke-width="5"/>`;
      b += `<rect x="${BX}" y="${BY - 40}" width="${F1(BW * 0.14 * wk)}" height="80" rx="16" fill="${PC.water}"/>`;
      b += g(text(BX, BY + 96, 'みず：およそ 13〜14.5パーセント', { size: 44, w: 900, anchor: 'start', fill: '#2f6fb5' }), { o: prog(t, cue(1) + 1.6, 0.4) });
      out += g(b, { o: bO });
    }
    // かたい皮
    const sl = prog(t, cue(2) + 0.3, 0.4);
    if (sl > 0) {
      out += g(`<path d="M ${KX + 222} ${KY + 60} L ${KX + 420} ${KY + 60}" stroke="${PC.skinDark}" stroke-width="6" stroke-linecap="round"/><circle cx="${KX + 222}" cy="${KY + 60}" r="9" fill="${PC.skinDark}"/>`, { o: sl }) + pop(badge('かたい かわ', { fill: PC.skinDark, size: 52, pad: 40 }), t, cue(2) + 0.3, KX + 590, KY + 60);
      const c = 'みずを そとへ にがさない';
      out += pop(badge(c, { fill: C.ink, size: 44 }), t, cue(2) + 2.4, 1250, 700);
    }
    return out;
  },
});

// 4. 熱すると、湯気が中からおす
SCENES.push({
  id: 'pressure',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>` + topBadge();
    const KX = 600, KY = 436, KS = 3.8, tBreak = cue(3) + (cueE(3) - cue(3)) * 0.72;
    const hk = prog(t, cue(0) + 0.5, Math.max(4, tBreak - cue(0) - 0.5)), temp = Math.round(lerp(20, 180, hk) / 5) * 5;
    out += `<rect x="${KX - 380}" y="700" width="760" height="26" rx="10" fill="${PC.potDark}"/>` + flames(KX - 260, KX + 260, 790, t, 6, 0.7);
    const heat = eo(clamp(hk * 1.6)), push = prog(t, cue(0) + 3.2, 1.2) * (0.6 + 0.4 * hk), brk = prog(t, tBreak, 0.5);
    const sh = hk * 3 * (1 - brk);
    out += g(kernelCut(t, { heat, push: push * (1 - brk), crack: brk }), { x: KX + Math.sin(t * 40) * sh, y: KY + Math.cos(t * 33) * sh * 0.5, s: KS * (1 + 0.03 * hk) });
    if (brk > 0 && brk < 1) out += `<circle cx="${KX}" cy="${KY - 160}" r="${F1(60 + 260 * brk)}" fill="#fff" opacity="${F1(0.8 * (1 - brk))}"/>`;
    if (t > tBreak && t < tBreak + 0.9) out += ponText(KX + 300, 260, (t - tBreak) / 0.9, 90);
    out += pop(badge('みず → ゆげ', { fill: PC.water, size: 46 }), t, cue(0) + 2.0, KX, 146, { end: cue(2) - 0.2 });
    // 温度計
    const TX = 1130, T0 = 660, T1 = 270, ty = lerp(T0, T1, hk);
    let th = `<rect x="${TX - 22}" y="${T1 - 30}" width="44" height="${T0 - T1 + 50}" rx="22" fill="#fff" stroke="#b9c0c8" stroke-width="6"/><circle cx="${TX}" cy="${T0 + 40}" r="40" fill="#e8412c" stroke="#b9c0c8" stroke-width="6"/>`;
    th += `<rect x="${TX - 10}" y="${F1(ty)}" width="20" height="${F1(T0 + 30 - ty)}" rx="8" fill="#e8412c"/>`;
    th += `<path d="M ${TX + 34} ${T1} l 30 0" stroke="${C.ink}" stroke-width="5"/>` + text(TX + 74, T1 + 2, '180ど', { size: 36, w: 900, anchor: 'start', fill: C.muted });
    th += `<rect x="${TX - 100}" y="${T1 - 150}" width="200" height="84" rx="20" fill="${hk >= 1 ? '#e8412c' : C.ink}"/>` + ctext(TX, T1 - 106, temp + 'ど', { size: 50, w: 900, fill: '#fff' });
    out += g(th, { o: prog(t, 0.4, 0.5) });
    // 圧力なべ
    const pO = prog(t, cue(2) - 0.1, 0.5);
    if (pO > 0) {
      let c = card(460, 380);
      c += `<rect x="-130" y="-40" width="260" height="150" rx="22" fill="#9aa7b4" stroke="#6f7d8a" stroke-width="6"/><rect x="-150" y="-66" width="300" height="34" rx="14" fill="#6f7d8a"/><rect x="-200" y="-10" width="60" height="22" rx="10" fill="#3d4650"/><rect x="140" y="-10" width="60" height="22" rx="10" fill="#3d4650"/>`;
      c += `<rect x="-12" y="${F1(-104 + Math.sin(t * 9) * 3)}" width="24" height="38" rx="6" fill="#3d4650"/>`;
      for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; c += `<circle cx="${F1(Math.sin(t * 2 + i * 2) * 14)}" cy="${F1(-116 - f * 60)}" r="${F1(8 + f * 12)}" fill="#dfe9f0" opacity="${F1((1 - f) * 0.9)}"/>`; }
      c += ctext(0, 156, 'あつりょくなべ みたい', { size: 36, w: 900 });
      out += g(c, { x: 1560, y: 340, o: pO, s: lerp(0.95, 1, eo(pO)) });
    }
    out += pop(badge('かわが やぶれる！', { fill: '#e8412c', size: 48 }), t, tBreak + 0.95, KX, 146);
    out += kidShow('B', t, 1700, 850, { s: 0.55, start: cue(1) - 1.3, n: 0, side: 'left', end: cue(2) + 0.3 });
    return out;
  },
});

// 5. 皮がやぶれて、でんぷんがふくらむ
SCENES.push({
  id: 'foam',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // A ふくらむところ
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      const gk = eo(prog(t, cue(0) + 0.6, 2.6)), CX = 960, CY = 470;
      let a = '';
      // 湯気
      for (let i = 0; i < 8; i++) { const f = ((t - cue(0)) * 0.5 + i / 8) % 1, an = i * 0.785 + 0.3; a += `<circle cx="${F1(CX + Math.cos(an) * (150 + f * 240) * gk)}" cy="${F1(CY + Math.sin(an) * (120 + f * 200) * gk - f * 60)}" r="${F1(16 + f * 26)}" fill="#e6eef4" opacity="${F1(gk * (1 - f) * 0.9)}"/>`; }
      if (gk < 0.35) a += g(kernelCut(t, { heat: 1, crack: 1 }), { x: CX, y: CY, s: 3.0 * (1 + gk * 0.4), o: 1 - prog(gk, 0.2, 0.15) });
      if (gk > 0.05) a += g(popped({}), { x: CX, y: CY, s: lerp(0.5, 2.6, gk), r: lerp(-30, 0, gk), o: prog(gk, 0.05, 0.15) });
      a += pop(badge('やわらかい でんぷんが ふくらむ', { fill: C.ochre, size: 44 }), t, cue(0) + 2.4, CX, 150);
      a += pop(badge('ゆげ', { fill: '#7f95a6', size: 40 }), t, cue(0) + 3.6, CX + 470, 330);
      out += g(a, { o: aO });
    }
    // B くらべる
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      const KX = 330, PX = 760, Y = 400, rk = 62 * 1.5, rp = rk * 2;
      let b = g(kernel(), { x: KX, y: Y, s: 1.5 }) + g(popped({}), { x: PX, y: Y, s: rp / 105 });
      const lk = prog(t, cue(1) + 0.8, 0.5);
      const dim = (x, r, lab, col) => `<path d="M ${x - r} ${Y + 230} L ${x + r} ${Y + 230} M ${x - r} ${Y + 212} L ${x - r} ${Y + 248} M ${x + r} ${Y + 212} L ${x + r} ${Y + 248}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
      b += g(dim(KX, rk, '', C.blueUi) + dim(PX, rp, '', '#e8541e'), { o: lk });
      b += pop(badge('おおきさ およそ 2ばい', { fill: '#e8541e', size: 44 }), t, cue(1) + 1.4, (KX + PX) / 2 + 40, 150);
      // てんびん
      const sO = prog(t, cue(1) + 3.4, 0.5);
      if (sO > 0) {
        const SX = 1380, SY = 300, tilt = Math.sin(t * 2) * 1.2 * (1 - prog(t, cue(1) + 3.4, 2));
        let s = `<path d="M 0 0 L 0 300 M -90 300 L 90 300" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>`;
        s += `<g transform="rotate(${F1(tilt)})"><path d="M -260 0 L 260 0" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>` +
          [[-260, g(kernel(), { y: 132, s: 0.6 })], [260, g(popped({}), { y: 112, s: 0.56 })]].map(([x, it]) => `<g transform="translate(${x} 0)"><path d="M 0 0 L -80 180 M 0 0 L 80 180" stroke="${C.muted}" stroke-width="5"/><path d="M -96 180 Q 0 220 96 180 Z" fill="#c9b78f"/>${it}</g>`).join('') + `</g><circle r="14" fill="${C.ink}"/>`;
        b += g(s, { x: SX, y: SY, o: sO * (1 - prog(t, cue(2) - 0.4, 0.3)) });
        b += pop(badge('おもさは ほとんど おなじ', { fill: C.blueUi, size: 42 }), t, cue(1) + 4.2, SX, 150, { end: cue(2) - 0.2 });
      }
      // あわの中
      const zO = prog(t, cue(2) - 0.1, 0.5);
      if (zO > 0) {
        const ZX = 1380, ZY = 440, ZR = 250;
        let z = `<path d="M ${PX + 90} ${Y - 30} L ${ZX - ZR + 30} ${ZY - 80}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 10"/><circle cx="${PX + 80}" cy="${Y - 30}" r="46" fill="none" stroke="${C.blueUi}" stroke-width="8"/>`;
        z += `<clipPath id="fz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="${PC.white}"/><g clip-path="url(#fz)">`;
        for (let i = 0; i < 46; i++) { const x = ZX - ZR + rnd(i, 31) * ZR * 2, y = ZY - ZR + rnd(i, 32) * ZR * 2, r = 22 + rnd(i, 33) * 40; z += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r * Math.max(back(prog(t, cue(2) + 0.3 + i * 0.03, 0.4)), 0))}" fill="#f3ead2" stroke="${PC.edge}" stroke-width="5"/>`; }
        z += `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`;
        b += g(z, { o: zO }) + pop(badge('すきまだらけの あわ', { fill: C.blueUi, size: 46 }), t, cue(2) + 1.0, ZX, 760);
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. とびはねるのは、でんぷんの「足」が底をけるから
SCENES.push({
  id: 'leg',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>`;
    const PAN = 760;
    out += `<rect x="0" y="${PAN}" width="1920" height="40" fill="${PC.potDark}"/><rect x="0" y="${PAN + 40}" width="1920" height="300" fill="#39424b"/>` + topBadge();
    // A ぴょんぴょん はねる
    const aO = 1 - prog(t, cue(1) - 0.4, 0.4);
    if (aO > 0) {
      let a = '';
      [[420, 0.5, 300], [900, 1.5, 380], [1380, 2.4, 260], [660, 3.1, 330], [1160, 3.8, 300]].forEach(([x, st, h], i) => {
        const q = t - st;
        if (q < 0) { a += g(kernel(), { x, y: PAN - 26, s: 0.7, r: 84 }); return; }
        const u = clamp(q / 1.0), y = PAN - 60 - Math.sin(u * Math.PI) * h;
        a += g(popped({}), { x: x + u * 70, y, s: 0.7 * Math.max(back(clamp(q / 0.2)), 0.3), r: u * 300 });
        if (q < 0.6) a += ponText(x + 20, PAN - 200, q / 0.6, 60);
      });
      a += pop(badge('ぴょん！', { fill: '#e8541e', size: 52, pad: 40 }), t, cue(0) + 1.2, 960, 200);
      out += g(a, { o: aO });
    }
    // B ゆっくり見る
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      const tL = cue(1) + (cueE(1) - cue(1)) * 0.5, tPush = cue(2) + 0.6, tJump = cue(2) + (cueE(2) - cue(2)) * 0.62;
      const leg = eo(prog(t, tL, 2.0)), ps = eio(prog(t, tPush, tJump - tPush)), air = clamp((t - tJump) / 2.6), flying = t > tJump;
      const BX0 = 820, BY0 = PAN - 172, FX = 570, FY = PAN - 36;
      // 体の場所：足でおして少しもち上がり、そのあと とび上がる
      let bx = BX0, by = BY0 - ps * 70, rot = -6 * ps;
      if (flying) { bx = BX0 + air * 260; by = BY0 - 70 - Math.sin(air * Math.PI) * 250 + air * 58; rot = -6 + air * 186; }
      let b = '';
      const legLen = flying ? 1 - clamp(air * 3) : 1;
      if (leg > 0 && legLen > 0) {
        const fx = flying ? lerp(FX, bx - 90, clamp(air * 3)) : lerp(bx - 90, FX, leg), fy = flying ? lerp(FY, by + 60, clamp(air * 3)) : lerp(by + 50, FY, leg);
        const sq = flying ? 0 : Math.sin(prog(t, tPush, (tJump - tPush) * 0.5) * Math.PI) * 14;
        b += `<path d="M ${F1(bx - 80)} ${F1(by + 50)} Q ${F1((bx + fx) / 2 - 30 - sq)} ${F1((by + fy) / 2 + 30)} ${F1(fx)} ${F1(fy)}" fill="none" stroke="${PC.edge}" stroke-width="88" stroke-linecap="round"/><path d="M ${F1(bx - 80)} ${F1(by + 50)} Q ${F1((bx + fx) / 2 - 30 - sq)} ${F1((by + fy) / 2 + 30)} ${F1(fx)} ${F1(fy)}" fill="none" stroke="${PC.white}" stroke-width="80" stroke-linecap="round"/>`;
      }
      b += g(popped({}), { x: bx, y: by, s: 1.6, r: rot });
      out += g(b, { o: bO });
      out += pop(badge('1びょうに 2900コマの カメラ', { fill: C.ink, size: 38 }), t, cue(1) + 0.4, 1500, 150, { end: cue(4) - 0.3 });
      out += pop(`<path d="M 60 -40 L 0 0" stroke="#e8541e" stroke-width="7" stroke-linecap="round"/>` + g(badge('あし', { fill: '#e8541e', size: 50, pad: 38 }), { x: 120, y: -70 }), t, tL + 1.6, FX - 250, FY - 150, { end: tJump + 0.3 });
      if (!flying) {
        const dn = win(t, tPush, tJump, 0.3);
        if (dn > 0) out += g(`<path d="M 0 -50 L 0 0 M -20 -22 L 0 0 L 20 -22" fill="none" stroke="#e8412c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(-30, -40, 'そこを おす', { size: 40, w: 900, fill: '#e8412c', anchor: 'end' }), { x: FX - 40, y: FY - 60 + Math.sin(t * 8) * 5, o: dn });
      } else {
        const up = win(t, tJump, Math.min(tJump + 2.4, cue(4) - 0.2), 0.3);
        if (up > 0) out += g(`<path d="M 0 50 L 0 0 M -20 22 L 0 0 L 20 22" fill="none" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(34, 26, 'ばねの ように はねる', { size: 40, w: 900, fill: C.blueUi, anchor: 'start' }), { x: 1400, y: 330, o: up });
      }
      // ロケットではない
      const rO = prog(t, cue(4) - 0.1, 0.5);
      if (rO > 0) {
        let c = card(520, 430);
        c += g(popped({}), { x: 0, y: -70, s: 0.6 });
        for (let i = 0; i < 5; i++) { const f = (t * 1.2 + i / 5) % 1; c += `<circle cx="${F1(Math.sin(i * 2.4) * 16 * f)}" cy="${F1(10 + f * 90)}" r="${F1(10 + f * 16)}" fill="#dfe9f0" opacity="${F1(1 - f)}"/>`; }
        c += ctext(0, 160, 'ゆげの ロケット？', { size: 40, w: 900 });
        c += g(cross(0, -20, 1.5), { o: prog(t, cue(4) + 1.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 1.6, 0.3))) });
        out += g(c, { x: 1560, y: 400, o: rO, s: lerp(0.95, 1, eo(rO)) });
      }
      out += kidShow('K', t, 300, 740, { s: 0.6, start: cue(3) - 1.3, n: 0, side: 'right', end: cue(4) + 0.4 });
    }
    return out;
  },
});

// 7. ポンッという音
SCENES.push({
  id: 'sound',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 1160, y: 330 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.5, cue(1) - 0.1, 0.3) });
    if (t < cue(1)) { const q = (t - cue(0) - 0.4) % 1.6; out += g(popped({}), { x: 800, y: 400, s: 1.2, o: win(t, 0.3, cue(1) - 0.1, 0.3) }) + (q > 0 && q < 0.9 ? g(ponText(800, 190, q / 0.9, 100), { o: win(t, 0.3, cue(1) - 0.1, 0.3) }) : ''); }
    // 時間の線
    const lO = prog(t, cue(1) - 0.2, 0.5);
    if (lO > 0) {
      const X0 = 260, X1 = 1660, Y = 660, XA = 620, XB = 1200;
      const tA = cue(1) + 1.2, tB = cue(1) + (cueE(1) - cue(1)) * 0.72, ph = t < tA ? lerp(X0, XA, prog(t, cue(1), 1.2)) : t < tB ? lerp(XA, XB, (t - tA) / (tB - tA)) : lerp(XB, X1 - 40, eo(prog(t, tB, 3)));
      let l = `<path d="M ${X0} ${Y} L ${X1} ${Y} M ${X1 - 26} ${Y - 22} L ${X1} ${Y} L ${X1 - 26} ${Y + 22}" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(X1 - 10, Y + 56, 'じかん', { size: 36, w: 900, anchor: 'end', fill: C.muted });
      l += `<path d="M ${X0} ${Y} L ${F1(ph)} ${Y}" stroke="#e8541e" stroke-width="10" stroke-linecap="round"/><circle cx="${F1(ph)}" cy="${Y}" r="18" fill="#e8541e"/>`;
      const hitA = prog(t, tA, 0.3), hitB = prog(t, tB, 0.3);
      l += `<circle cx="${XA}" cy="${Y}" r="14" fill="${C.ink}"/><circle cx="${XB}" cy="${Y}" r="14" fill="${C.ink}"/>`;
      l += g(kernelCut(t, { heat: 1, crack: hitA }), { x: XA, y: 400, s: 2.2 }) + g(ctext(0, 0, 'かわが やぶれる', { size: 44, w: 900 }), { x: XA, y: Y + 70, o: hitA });
      if (hitB > 0) {
        let s = g(popped({}), { x: XB, y: 420, s: 1.25 * Math.max(back(hitB), 0.01) });
        for (let i = 0; i < 6; i++) { const f = ((t - tB) * 0.6 + i / 6) % 1, an = -Math.PI / 2 + (i - 2.5) * 0.5; s += `<circle cx="${F1(XB + Math.cos(an) * (130 + f * 130))}" cy="${F1(420 + Math.sin(an) * (130 + f * 130))}" r="${F1(12 + f * 20)}" fill="#e3ebf1" opacity="${F1(hitB * (1 - f))}"/>`; }
        l += s + g(ctext(0, 0, 'すこし あとに', { size: 44, w: 900, fill: '#e8541e' }), { x: XB, y: Y + 70, o: hitB });
        const q = t - tB; if (q < 1.0) l += ponText(XB + 300, 360, q / 1.0, 100); else l += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="#e8541e" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">ポンッ</text>`, { x: XB + 300, y: 330, r: -8, s: 1.1 });
      }
      out += g(l, { o: lO });
      const c = 'ゆげが そとへ ぬける おと…かも（まだ かんがえ）';
      out += pop(badge(c, { fill: C.blueUi, size: fit(c, 1100, 46) }), t, cue(2) + 0.6, 960, 160);
    }
    return out;
  },
});

// 8. はじけないつぶ：皮のきずから湯気がもれる
SCENES.push({
  id: 'crack',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>` + topBadge();
    const LX = 520, RX = 1400, KY = 430, KS = 3.3;
    out += `<rect x="120" y="700" width="1680" height="26" rx="10" fill="${PC.potDark}"/>` + flames(LX - 200, LX + 200, 790, t, 4, 0.7) + flames(RX - 200, RX + 200, 790, t, 4, 0.7);
    const tPop = cue(1) + (cueE(1) - cue(1)) * 0.8, hk = prog(t, 0.3, Math.max(3, tPop - 0.3)), heat = eo(clamp(hk * 1.5)), pp = prog(t, tPop, 0.4);
    // 左：きずなし → はじける
    if (pp < 1) out += g(kernelCut(t, { heat, push: hk * 0.9, crack: pp }), { x: LX + Math.sin(t * 40) * hk * 3, y: KY, s: KS, o: 1 - pp });
    if (pp > 0) out += g(popped({}), { x: LX, y: KY - 20, s: lerp(0.6, 2.0, eo(prog(t, tPop, 0.6))), o: pp }) + (t - tPop < 0.9 ? ponText(LX + 230, 240, (t - tPop) / 0.9, 90) : '');
    // 右：きずあり → 湯気がもれて、はじけない
    out += g(kernelCut(t, { heat: heat * 0.8, scar: true, leak: prog(t, cue(1) + 0.4, 1), push: 0.18 * hk }), { x: RX, y: KY, s: KS });
    out += pop(badge('きずの ない つぶ', { fill: C.accent, size: 42 }), t, 0.5, LX + 60, 152, { end: tPop });
    out += pop(badge('はじけた！', { fill: '#e8541e', size: 46 }), t, tPop + 0.95, LX + 60, 152);
    out += pop(badge('かわに きずが ある つぶ', { fill: PC.skinDark, size: 42 }), t, cue(0) + 1.2, RX - 130, 152);
    out += pop(badge('ゆげが もれる', { fill: C.red, size: 38 }), t, cue(1) + 1.6, RX + 290, KY - 40);
    out += pop(`<path d="M 180 -26 L 226 0 L 180 26 Z" fill="${C.ink}"/>` + card(380, 170, { fill: C.ink }) + ctext(0, -30, 'おす ちからが', { size: 42, w: 900, fill: '#fff' }) + ctext(0, 32, 'たかまらない', { size: 42, w: 900, fill: '#fff' }), t, cue(1) + 4.6, 960, 460);
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -540, L1 = 'なかの みずが ゆげに なって、なかから おす', sz = fit(L1, 1000, 56, 900);
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['みずが ゆげに なる', '#2f6fb5'], ['かわを なかから おす', PC.skinDark], ['かわが やぶれて ふくらむ', '#e8541e']], t, 960, 540, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      a += pop(g(kernelCut(t, { heat: 0.7, push: 0.8 }), { x: -200, s: 1.5 }) + `<path d="M -60 0 L 50 0 M 24 -24 L 50 0 L 24 24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(popped({}), { x: 200, s: 0.95 }), t, 2.0, 960, 720);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'おとなが つくる とき、はなれた ところから みる', C.ink],
        [dot(C.accent), 'はじける まえの つぶと、あとの しろい ところを くらべる', C.ink],
        [dot(C.ochre), 'はじけなかった つぶの かわに、きずは ある？', C.ink],
        [warnIcon, 'なべ・あぶら・ゆげは あつい。つくるのは おとな', C.red],
        [warnIcon, 'ふたを とる ときも、かおを ちかづけない', C.red],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 44, 900)));
      items.forEach(([icn, s, col], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 110, 330 + i * 104); });
      const PX = 1560, PY = 500, W = 560, H = 520;
      const p1 = win(t, cue(1) + 0.3, cue(3) + 0.1, 0.3);
      if (p1 > 0) b += g(card(W, H, { fill: '#fdf3e3' }) + g(kernel(), { x: -130, y: 10, s: 1.3 }) + g(popped({}), { x: 110, y: 0, s: 1.15 }) + ctext(-130, 180, 'まえ', { size: 44, w: 900 }) + ctext(110, 180, 'あと', { size: 44, w: 900 }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p2 > 0) b += g(card(W, H, { fill: '#fdf3e3' }) + g(kernel({ scar: true }), { x: -20, y: 10, s: 2.6 }) + `<circle cx="42" cy="-52" r="${F1(66 + Math.sin(t * 4) * 5)}" fill="none" stroke="${C.red}" stroke-width="9"/>` + ctext(0, 222, 'きずは あるかな？', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 });
      const p3 = prog(t, cue(4) + 0.1, 0.3);
      if (p3 > 0) {
        let s = card(W, H, { fill: '#fdf3e3' });
        s += `<rect x="-250" y="150" width="270" height="20" rx="8" fill="#58616b"/><rect x="-220" y="40" width="210" height="100" rx="14" fill="#9aa7b4" stroke="${PC.pot}" stroke-width="6"/><path d="M -230 40 Q -115 -20 0 40 Z" fill="#dfeef7" stroke="${PC.pot}" stroke-width="6" stroke-linejoin="round"/>` + flames(-190, -40, 172, t, 3, 0.36);
        for (let i = 0; i < 3; i++) { const f = (t * 0.6 + i / 3) % 1; s += `<circle cx="${F1(-115 + Math.sin(t * 2 + i * 2) * 14)}" cy="${F1(-30 - f * 90)}" r="${F1(12 + f * 16)}" fill="#fff" opacity="${F1((1 - f) * 0.9)}"/>`; }
        s += `<g transform="translate(170 235) scale(0.42)">${sister(t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [-8, -2] })}</g>`;
        s += `<path d="M 40 80 L 100 80 M 58 62 L 40 80 L 58 98 M 82 62 L 100 80 L 82 98" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
        s += ctext(0, -200, 'はなれて みる', { size: 44, w: 900, fill: C.red });
        b += g(s, { x: PX, y: PY, o: p3 });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「とうもろこし」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR), 372, face(kR));
    out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
    return out;
  },
});
// ---------- 描く ----------
const svg = document.getElementById('stage');
const capEl = document.querySelector('#cap span');
function sceneDur(i) { return window.TL ? TL.scenes[i].dur : 10; }
function show(i, t) {
  const sc = SCENES[i];
  const D = sceneDur(i);
  NOW = { i, t };
  const edge = i === 0 ? 1 - prog(t, D - 0.3, 0.3) : i === SCENES.length - 1 ? prog(t, 0, 0.3) : Math.min(prog(t, 0, 0.3), 1 - prog(t, D - 0.3, 0.3));
  svg.innerHTML = DEFS + sc.draw(t) + (edge < 1 ? `<rect width="1920" height="1080" fill="${C.paper}" opacity="${1 - edge}"/>` : '');
  const L = SL().find(l => l.who === 'N' && l.text && t >= l.start - 0.15 && t < l.end + 0.35);
  capEl.textContent = L ? L.text : '';
  capEl.className = sc.night ? 'night' : '';
  capEl.style.opacity = L ? String(win(t, L.start - 0.15, L.end + 0.35, 0.15)) : '0';
}
window.sceneDur = sceneDur;
window.SCENES = SCENES;
window.show = show;
window.TOTAL = SCENES.reduce((a, s, i) => a + sceneDur(i), 0);
