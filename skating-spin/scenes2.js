// 1. つかみ：うでをよせると、きゅうに速く回る
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = rink(t) + topBadge();
    const tIn = cue(1) + (cueE(1) - cue(1)) * 0.5;
    const armF = x => 1 - eio(prog(x, tIn, 0.9));
    const arm = armF(t), phi = spinPhi(t, armF, 0.42, 6);
    out += iceShadow(960, 792, 1.2) + g(skater(phi, arm, { spd: 1 - arm }), { x: 960, y: 790, s: 1.25 });
    out += pop(badge('スピン', { fill: C.blueUi, size: 52, pad: 44 }), t, cue(0) + 2.2, 960, 180, { end: cue(1) + 0.3 });
    out += pop(badge('うでを ぎゅっ', { fill: SK.dressDark, size: 46 }), t, tIn + 0.2, 560, 420, { end: cue(3) - 0.2 });
    out += pop(badge('きゅうに はやく！', { fill: '#d4612a', size: 46 }), t, tIn + 1.0, 1380, 420, { end: cue(3) - 0.2 });
    out += kidShow('B', t, 1680, 850, { s: 0.55, start: cue(2) - 1.4, n: 0, side: 'left', look: [-7, -4], end: cue(3) + 0.2 });
    const cO = win(t, cue(3) + 0.3, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const q = 'けりなおして いないのに、なぜ はやく なるの？', sz = fit(q, 1180, 58);
      out += g(card(1320, 150) + ctext(0, 4, q, { size: sz, w: 900 }), { x: 960, y: 200 - (1 - eo(prog(t, cue(3) + 0.3, 0.5))) * 30, o: cO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">スケートの <tspan fill="${SK.dress}">スピン</tspan>は、</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">うでを ちぢめると なぜ <tspan fill="#d4612a">速く</tspan>なるの？</text>`, { x: 960, y: 570, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const a2 = x => (Math.floor((x - t0) / 1.6) % 2 === 0 ? 1 : 0), ar = x => { const u = (x - t0) / 1.6, f = u - Math.floor(u), on = Math.floor(u) % 2 === 0 ? 1 : 0; return f < 0.25 ? lerp(1 - on, on, eio(f / 0.25)) : on; };
      out += pop(g(skater(spinPhi(t, ar, 0.4, 5, t0), ar(t), { spd: 1 - ar(t) }), { s: 0.62 }), t, t0 + 1.8, 960, 900);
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
    const opts = [['①', 'うでの おもさが、からだの まんなかに ちかづく'], ['②', 'うでを よせる ときに、こおりを つよく けっている'], ['③', 'うでを ちぢめると、かぜが あたらなく なる']];
    const sz = Math.min(...opts.map(([, s]) => fit(s, 1040, 50, 700)));
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-610" y="-76" width="1220" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1200, 132) +
        `<circle cx="-520" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-520, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-456, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 760, 390 + i * 168);
    });
    out += kidShow('S', t, 1690, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1690, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 上から見る：じくから遠い重さほど、回り方を変えにくい
SCENES.push({
  id: 'top',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const armF = x => 1 - eio(prog(x, cue(3) + 0.6, 1.0));
    const arm = armF(t), phi = spinPhi(t, armF, 0.16, 4);
    // 正面の人と、じく
    const FX = 400, FY = 800;
    out += `<ellipse cx="${FX}" cy="${FY + 4}" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(phi, arm, {}), { x: FX, y: FY, s: 1.15 });
    const ax = eo(prog(t, cue(0) + 1.0, 1.0));
    if (ax > 0) {
      out += `<line x1="${FX}" y1="${lerp(540, 220, ax)}" x2="${FX}" y2="${lerp(540, 840, ax)}" stroke="${C.red}" stroke-width="7" stroke-dasharray="22 14" stroke-linecap="round"/>`;
      out += pop(badge('じく', { fill: C.red, size: 44 }), t, cue(0) + 1.8, FX + 110, 230);
    }
    // 上から見た絵
    const TX = 1240, TY = 440, R = 235;
    const tO = prog(t, cue(1) - 0.4, 0.5);
    if (tO > 0) {
      let a = `<circle r="${R + 62}" fill="${SK.ice}" stroke="${SK.ice2}" stroke-width="6"/>`;
      const r = lerp(R * 0.2, R, arm);
      a += `<circle r="${F1(r)}" fill="none" stroke="#e58a2a" stroke-width="7" stroke-dasharray="18 14" opacity="${prog(t, cue(1) + 1.6, 0.5)}"/>`;
      a += skaterTop(phi, arm, { R, glow: win(t, cue(2), cue(3) + 0.4, 0.4) * (0.7 + 0.3 * Math.sin(t * 6)) });
      a += `<circle r="9" fill="${C.red}"/>`;
      out += g(a, { x: TX, y: TY, o: tO });
      out += pop(badge('うえから みると', { fill: C.blueUi, size: 40 }), t, cue(1) - 0.2, TX, 130);
      out += pop(badge('おおきな えん', { fill: '#d4762a', size: 42 }), t, cue(1) + 2.6, TX + 330, 220, { end: cue(2) - 0.2 });
      const c2 = 'とおい おもさほど、まわりかたを かえにくい';
      out += pop(badge(c2, { fill: C.ink, size: fit(c2, 900, 44) }), t, cue(2) + 0.6, TX - 60, 786, { end: cue(3) + 0.3 });
      const c3 = 'よせると「かえにくさ」が ちいさく なる';
      out += pop(badge(c3, { fill: SK.dressDark, size: fit(c3, 900, 44) }), t, cue(3) + 1.4, TX - 60, 786);
    }
    return out;
  },
});

// 4. 回るいきおいは、そのまま
SCENES.push({
  id: 'keep',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const tIn = cue(2) + 1.6;
    const armF = x => 1 - eio(prog(x, tIn, 1.2));
    const arm = armF(t), phi = spinPhi(t, armF, 0.3, 4);
    out += `<ellipse cx="330" cy="804" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(phi, arm, { spd: (1 - arm) * 0.9 }), { x: 330, y: 800, s: 1.15 });
    // 四角：よこ＝変えにくさ、たて＝速さ、広さ＝回るいきおい（同じ）
    const A = 600 * 200, W = lerp(240, 600, arm), H = A / W, X0 = 880, Y0 = 720;
    const rO = prog(t, cue(0) + 0.4, 0.5);
    if (rO > 0) {
      let r = `<rect x="${X0}" y="${F1(Y0 - H)}" width="${F1(W)}" height="${F1(H)}" rx="18" fill="#ffd98a" stroke="#d4762a" stroke-width="8"/>`;
      r += ctext(X0 + W / 2, Y0 - H / 2 - (W < 420 ? 30 : 0), W < 420 ? 'まわる' : 'まわる いきおい', { size: 46, w: 900, fill: '#8a4a12' });
      if (W < 420) r += ctext(X0 + W / 2, Y0 - H / 2 + 30, 'いきおい', { size: 46, w: 900, fill: '#8a4a12' });
      out += g(r, { o: rO });
      const lk = prog(t, cue(1) + 1.2, 0.4);
      out += pop(badge('ひろさは おなじ まま', { fill: '#d4762a', size: 42 }), t, cue(1) + 3.0, 1200, 160);
      const dO = prog(t, cue(2) + 0.3, 0.4);
      if (dO > 0) {
        let d = `<path d="M ${X0} ${Y0 + 44} L ${F1(X0 + W)} ${Y0 + 44} M ${X0 + 18} ${Y0 + 30} L ${X0} ${Y0 + 44} L ${X0 + 18} ${Y0 + 58} M ${F1(X0 + W - 18)} ${Y0 + 30} L ${F1(X0 + W)} ${Y0 + 44} L ${F1(X0 + W - 18)} ${Y0 + 58}" fill="none" stroke="${SK.dressDark}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
        d += text(X0 + W + 30, Y0 + 46, 'かえにくさ', { size: 42, w: 900, fill: SK.dressDark, anchor: 'start' });
        d += `<path d="M ${X0 - 44} ${Y0} L ${X0 - 44} ${F1(Y0 - H)} M ${X0 - 58} ${Y0 - 18} L ${X0 - 44} ${Y0} L ${X0 - 30} ${Y0 - 18} M ${X0 - 58} ${F1(Y0 - H + 18)} L ${X0 - 44} ${F1(Y0 - H)} L ${X0 - 30} ${F1(Y0 - H + 18)}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
        d += text(X0 - 70, Y0 - H / 2, 'はやさ', { size: 42, w: 900, fill: C.blueUi, anchor: 'end' });
        out += g(d, { o: dO });
      }
    }
    out += kidShow('S', t, 1740, 850, { s: 0.5, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. 計算すると、6倍より速い
SCENES.push({
  id: 'calc',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('きょうかしょの けいさんの れい', { fill: C.ochre, size: 40 }), t, 0.4, 960, 150);
    const P = [[520, 0.8, 1, '1びょうに 0.8かい', C.blueUi, cue(0) + 1.0], [1400, 5.16, 0, '1びょうに およそ 5かい', '#d4612a', cue(1) - 0.2]];
    P.forEach(([x, w, arm, lab, col, st]) => {
      const o = prog(t, st, 0.5); if (o <= 0) return;
      let a = card(700, 560, { fill: SK.ice });
      a += `<ellipse cx="0" cy="186" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(t * w * TAU, arm, { spd: arm ? 0.15 : 1 }), { x: 0, y: 182, s: 0.95 });
      out += g(a, { x, y: 470, o });
      out += pop(badge(lab, { fill: col, size: 46 }), t, st + 0.8, x, 800);
    });
    const k = prog(t, cue(1) + 3.4, 0.4);
    if (k > 0) out += pop(`<path d="M -70 -30 L 20 -30 L 20 -62 L 90 0 L 20 62 L 20 30 L -70 30 Z" fill="#d4612a"/>`, t, cue(1) + 3.4, 960, 400, { s: 0.9 }) + pop(text(0, 0, '6ばいより', { size: 56, w: 900, fill: '#d4612a' }), t, cue(1) + 3.6, 960, 510) + pop(text(0, 0, 'はやい', { size: 56, w: 900, fill: '#d4612a' }), t, cue(1) + 3.7, 960, 580);
    return out;
  },
});

// 6. エネルギーは、きん肉から
SCENES.push({
  id: 'energy',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // うでを引きよせる動きをくり返す
    const per = 3.2, armF = x => { const f = (x % per) / per; return f < 0.45 ? 1 : f < 0.6 ? 1 - eio((f - 0.45) / 0.15) : f < 0.9 ? 0 : eio((f - 0.9) / 0.1); };
    const arm = armF(t), phi = spinPhi(t, armF, 0.3, 4);
    const SX = 430, SY = 800;
    out += `<ellipse cx="${SX}" cy="${SY + 4}" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(phi, arm, { spd: (1 - arm) * 0.9 }), { x: SX, y: SY, s: 1.15 });
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 760, y: 300 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.6, cue(1) - 0.1, 0.3) });
    const q = 'はやく まわる ぶんの エネルギーは どこから？';
    out += pop(badge(q, { fill: C.ochre, size: fit(q, 900, 42) }), t, cue(0) + 0.4, 1240, 170, { end: cue(1) - 0.1 });
    // 引きよせる矢印
    const pull = win(t, cue(1) + 0.3, cue(2) - 0.2, 0.3) * clamp(arm < 1 && arm > 0 ? 1 : 0.5);
    if (pull > 0) [1, -1].forEach(sg => { out += g(`<path d="M ${sg * 230} 0 L ${sg * 120} 0 M ${sg * 150} -22 L ${sg * 120} 0 L ${sg * 150} 22" fill="none" stroke="#d4612a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: SX, y: SY - 420, o: pull }); });
    // 食べもの → きん肉 → 回る
    const items = [[940, cue(2) + 0.2, onigiri, 'たべもの'], [1290, cue(1) + 0.4, g(muscle, { s: 1.15 }), 'きんにくの しごと'], [1640, cue(1) + 2.4, g(circArrow(46, C.blueUi, 12), {}), 'はやく まわる']];
    items.forEach(([x, st, ic, lab]) => {
      out += pop(`<circle r="104" fill="#fff" filter="url(#shadow)"/>` + ic + ctext(0, 152, lab, { size: 38, w: 900 }), t, st, x, 330);
    });
    const arrow = (x, st) => pop(`<path d="M -26 0 L 26 0 M 6 -20 L 26 0 L 6 20" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, t, st, x, 330);
    out += arrow(1115, cue(2) + 0.8) + arrow(1465, cue(1) + 2.0);
    out += kidShow('K', t, 1500, 840, { s: 0.6, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. 氷はすべりやすいから、いきおいが長くのこる
SCENES.push({
  id: 'ice',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#dcedf7"/>`;
    out += `<linearGradient id="iceg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="${SK.ice2}"/></linearGradient><rect x="0" y="640" width="1920" height="440" fill="url(#iceg2)"/><rect x="0" y="640" width="1920" height="8" fill="#fff"/>` + topBadge();
    // スケートぐつ（大きく）
    const BX = 620, BY = 640, sl = Math.sin(t * 1.4) * 60;
    let b = `<path d="M -150 -330 L 10 -330 L 16 -170 Q 150 -150 190 -90 Q 200 -40 180 -40 L -160 -40 Q -170 -180 -150 -330 Z" fill="#fff" stroke="#b9c7d2" stroke-width="8" stroke-linejoin="round"/>`;
    for (let i = 0; i < 4; i++) b += `<path d="M ${-40 + i * 8} ${-300 + i * 40} l 50 6" stroke="#8d9aa6" stroke-width="7" stroke-linecap="round"/>`;
    b += `<rect x="-130" y="-40" width="26" height="30" fill="#8d9aa6"/><rect x="110" y="-40" width="26" height="30" fill="#8d9aa6"/><path d="M -190 -12 L 210 -12 Q 236 -12 240 -34 L 240 0 L -190 0 Z" fill="#aab6c1" stroke="#7d8a96" stroke-width="5" stroke-linejoin="round"/>`;
    b += `<rect x="-150" y="-470" width="150" height="150" rx="30" fill="#f0c4ae"/>`;
    out += g(b, { x: BX + sl, y: BY });
    out += pop(badge('スケートぐつの は', { fill: '#58677a', size: 40 }), t, cue(0) + 3.4, 980, 560, { end: cue(1) - 0.2 });
    const fO = win(t, cue(0) + 5.2, cue(1) + 0.2, 0.4);
    if (fO > 0) out += g(`<path d="M 40 0 L -40 0 M -18 -18 L -40 0 L -18 18" fill="none" stroke="${C.red}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` + text(70, 2, 'まさつが ちいさい', { size: 46, w: 900, fill: C.red, anchor: 'start' }), { x: 400, y: 730, o: fO });
    out += pop(badge('とても すべりやすい', { fill: C.blueUi, size: 46 }), t, cue(0) + 1.2, 620, 180, { end: cue(1) - 0.2 });
    // 回りつづける人
    const o2 = prog(t, cue(1) - 0.2, 0.5);
    if (o2 > 0) {
      let a = card(620, 640, { fill: '#fff' });
      a += `<ellipse cx="0" cy="226" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater((t - cue(1)) * 2.2 * TAU, 0, { spd: 1 }), { x: 0, y: 222, s: 1.0 });
      a += g(circArrow(60, C.blueUi, 10), { x: 210, y: -230 });
      out += g(a, { x: 1440, y: 440, o: o2 });
      const c2 = 'いきおいが ながく のこる';
      out += pop(badge(c2, { fill: C.blueUi, size: 44 }), t, cue(1) + 3.6, 1440, 800);
      const c1 = 'じゃまする ちからが ちいさい';
      out += pop(badge(c1, { fill: C.red, size: 42 }), t, cue(1) + 0.8, 620, 180);
    }
    return out;
  },
});

// 8. 回るいすでも同じ
SCENES.push({
  id: 'chair',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fbf1dc"/><rect x="0" y="760" width="1920" height="320" fill="#e9d3ae"/><rect x="0" y="752" width="1920" height="14" fill="#d9bf92"/>`;
    out += `<rect x="1380" y="200" width="330" height="270" rx="12" fill="#bfe0f2" stroke="#fff" stroke-width="16"/><path d="M 1545 200 L 1545 470 M 1380 335 L 1710 335" stroke="#fff" stroke-width="10"/>` + topBadge();
    const tA = cue(1) + (cueE(1) - cue(1)) * 0.46, tB = cue(2) - 0.5, tC = cue(2) + (cueE(2) - cue(2)) * 0.62;
    const armF = x => x < tB ? 1 - eio(prog(x, tA, 0.9)) : x < tC ? eio(prog(x, tB, 0.7)) : 1 - eio(prog(x, tC, 0.9));
    const bot = t > tB + 0.2, ratio = t > tB ? 5 : 3;
    // ペットボトルを持つと、ちがいが大きくなる（角度は つなぎ目で飛ばないように足す）
    const phi = t <= tB ? spinPhi(t, armF, 0.22, 3) : spinPhi(tB, armF, 0.22, 3) + spinPhi(t, armF, 0.18, 5, tB);
    const arm = armF(t);
    out += g(skater(phi, arm, { seat: true, bottles: bot, dress: '#e8744f', dark: '#c4552f', hair: '#6b4a34', pony: true, spd: (1 - arm) * 0.8 }), { x: 800, y: 830, s: 1.3 });
    out += pop(badge('まわる いす', { fill: C.accent, size: 46 }), t, cue(0) + 0.8, 800, 170, { end: cue(1) - 0.1 });
    out += pop(badge('ひろげると ゆっくり', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.5, 360, 330, { end: tA + 0.2 });
    out += pop(badge('よせると はやい', { fill: '#d4612a', size: 46 }), t, tA + 0.6, 360, 330, { end: tB });
    const c = 'みずを いれた ペットボトル';
    out += pop(badge(c, { fill: '#3f79a8', size: 42 }), t, cue(2) + 0.6, 380, 330);
    out += pop(badge('もっと よく わかる', { fill: '#d4612a', size: 46 }), t, tC + 0.8, 1300, 600);
    return out;
  },
});

// 9. 飛びこみの選手
SCENES.push({
  id: 'diver',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#cfeaf7"/>`;
    out += `<rect x="0" y="760" width="1920" height="320" fill="#4aa3d8"/><rect x="0" y="760" width="1920" height="10" fill="#bfe6f7"/>`;
    for (let i = 0; i < 6; i++) out += `<path d="M ${120 + i * 330 + Math.sin(t + i) * 20} ${800 + (i % 2) * 20} q 40 -12 80 0" fill="none" stroke="#bfe6f7" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
    // 飛びこみ台
    out += `<rect x="150" y="440" width="40" height="330" fill="#8794a3"/><rect x="110" y="412" width="470" height="34" rx="8" fill="#e9eef2" stroke="#8794a3" stroke-width="6"/>` + topBadge();
    const t0 = cue(1) + 0.3, T = Math.max(3, cueE(1) - cue(1) - 0.8), u = clamp((t - t0) / T);
    const tuckF = v => Math.min(eio(clamp((v - 0.14) / 0.12)), 1 - eio(clamp((v - 0.72) / 0.12)));
    // 回る角度：丸めているときは速い。合わせて 2回半（頭から水に入る）
    const rot = v => { let a = 0, tot = 0; const n = 200; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, w = 1 / (1 - 0.82 * tuckF(x)); tot += w; if (x <= v) a += w; } return v >= 1 ? 900 : a / tot * 900; };
    const pos = v => [560 + 760 * v, 300 - 520 * v + 980 * v * v];
    const pose = v => g(diverFig(tuckF(v)), { x: pos(v)[0], y: pos(v)[1], r: rot(v), s: 1.0 });
    const uu = (t - t0) / T;
    if (t < t0) out += g(diverFig(0), { x: 540, y: 300 });
    else {
      // 通ったあとを うすく のこす
      [0.08, 0.3, 0.44, 0.58, 0.86].forEach(v => { if (u > v + 0.06) out += g(pose(v), { o: 0.3 }); });
      if (uu < 1.3) out += `<clipPath id="dvc"><rect x="0" y="0" width="1920" height="764"/></clipPath><g clip-path="url(#dvc)">${pose(uu)}</g>`;
      if (u >= 1) { const sp = prog(t, t0 + T, 0.9); out += [-1, 1].map(sg => `<path d="M ${1320 + sg * 20} 760 q ${sg * 60} ${-180 * Math.sin(sp * Math.PI)} ${sg * 130 * sp} ${-20}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${1 - sp}"/>`).join('') + `<ellipse cx="1320" cy="766" rx="${60 + 120 * sp}" ry="${10 + 10 * sp}" fill="none" stroke="#fff" stroke-width="7" opacity="${1 - sp}"/>`; }
    }
    out += pop(badge('とびこみ', { fill: C.blueUi, size: 48 }), t, cue(0) + 0.8, 1300, 180, { end: cue(1) + 0.2 });
    out += pop(badge('まるめる → はやく まわる', { fill: '#d4612a', size: 42 }), t, t0 + T * 0.26, 1400, 130);
    out += pop(badge('のばす → おそく なる', { fill: C.blueUi, size: 42 }), t, t0 + T * 0.76, 1560, 560);
    return out;
  },
});

// 10. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -540, L1 = 'うでの おもさが、からだの まんなかに ちかづく', sz = fit(L1, 1000, 56, 900);
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['おもさが じくに ちかづく', SK.dressDark], ['いきおいは そのまま', '#d4762a'], ['だから はやく まわる', C.blueUi]], t, 960, 560, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      const ar = x => { const f = (x % 4) / 4; return f < 0.4 ? 1 : f < 0.52 ? 1 - eio((f - 0.4) / 0.12) : f < 0.9 ? 0 : eio((f - 0.9) / 0.1); };
      a += pop(g(skater(spinPhi(t, ar, 0.35, 5), ar(t), { spd: 1 - ar(t) }), { s: 0.55 }), t, 2.0, 960, 840);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'うでを ひろげた ときと、よせた ときを くらべる', C.ink, cue(1)],
        [dot(C.accent), 'おなじ びょうすうで、かおが なんかい こっちを むく？', C.ink, cue(2)],
        [warnIcon, 'まわる いすは、かならず おとなと いっしょに', C.red, cue(3)],
        [warnIcon, 'まわりに ものが ない ところで、ゆっくり まわす', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1000, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 110, 350 + i * 118); });
      // くらべる絵：同じ時間に、顔がこっちを向いた回数
      const PX = 1560, PY = 520, tt = Math.max(0, t - cue(1));
      let p = card(600, 560, { fill: SK.ice });
      [[-150, 0.5, 1, C.blueUi], [150, 2.5, 0, '#d4612a']].forEach(([x, w, arm, col]) => {
        const turns = tt * w, n = Math.floor(Math.min(tt % 5.5, 4) * w + 0.25);
        p += `<ellipse cx="${x}" cy="206" rx="110" ry="16" fill="${SK.ice2}"/>` + g(skater(turns * TAU, arm, { spd: arm ? 0.1 : 0.9 }), { x, y: 202, s: 0.72 });
        p += `<circle cx="${x}" cy="-200" r="48" fill="${col}"/>` + text(x, -197, String(n), { size: 52, w: 900, fill: '#fff' });
      });
      p += `<rect x="-240" y="-262" width="480" height="12" rx="6" fill="#fff"/><rect x="-240" y="-262" width="${F1(480 * Math.min(tt % 5.5, 4) / 4)}" height="12" rx="6" fill="${C.ochre}"/>`;
      b += g(p, { x: PX, y: PY, o: prog(t, cue(1) + 0.3, 0.4) });
      b += pop(badge('かおが むいた かず', { fill: C.ink, size: 34 }), t, cue(2) + 0.2, PX, 200);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「スケート」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
