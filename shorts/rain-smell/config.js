// 雨のにおい ショート：縦の画面（1080×1920）用に描いた場面。道具（雨・においのつぶ・地面・細菌・あわ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['晴れの日', 'ポツポツ', '雨のにおい', '土っぽい', 'どこから', '雨の水', 'ほとんどにおいがありません', '地面', 'ゲオスミン', '放線菌', '細菌', '空気のあわ', 'パチン', 'シュワッ', '小さなつぶ'],
  capMax: 11,
  override: {
    // 1. 晴れの日が続いたあと、雨がポツポツ → 土っぽい「雨のにおい」 → どこから来る？
    hook(t) {
      const GY = 1010, rk = prog(t, cueF(0, 0.45), 2.2);
      let out = `<rect width="${W}" height="1920" fill="${mix('#bfe2f7', RS.rainSky, rk)}"/>`;
      out += g(sunDisc(860, 640, 70, 0), { o: 1 - rk });
      out += cloud(260 + t * 6, 640, 0.8, mix('#ffffff', '#aebcc7', rk)) + g(cloudG(700 - t * 4, 600, 1.2) + cloudG(180, 720, 0.9), { o: rk });
      out += `<path d="M 0 ${GY} Q 300 ${GY - 60} 600 ${GY - 20} T 1080 ${GY - 30} L 1080 ${GY + 10} L 0 ${GY + 10} Z" fill="${RS.grass}"/>`;
      out += house(760, GY - 22, 0.7) + tree(980, GY - 20, 0.75) + tree(560, GY - 14, 0.55, '#4c9a55');
      out += ground(GY, { col: mix(RS.dry, RS.soil, rk * 0.7), grass: false, seed: 3, y1: 1920, n: 60 });
      for (let i = 0; i < 22; i++) { const k = prog(t, cueF(0, 0.5) + i * 0.32, 0.3); if (k > 0) out += `<ellipse cx="${(330 + rnd(i, 31) * 720).toFixed(1)}" cy="${(GY + 40 + rnd(i, 32) * 200).toFixed(1)}" rx="${(24 * k).toFixed(1)}" ry="${(8 * k).toFixed(1)}" fill="${RS.soilDk}" opacity="0.5"/>`; }
      out += rain(t, 20, { x0: 0, x1: W, y0: 520, y1: GY + 60, o: rk, sp: 700, len: 30 });
      const sO = prog(t, cue(1) + 0.2, 1.0);
      out += smellUp(t, 640, GY + 60, 22, { w: 820, h: 360, o: sO, seed: 5 });
      [[420, 0], [620, 1], [820, 2], [990, 3]].forEach(([x, i]) => { out += wisp(x, GY - 10 - ((t * 26 + i * 37) % 90), t, 1.2, sO * (1 - ((t * 26 + i * 37) % 90) / 90) * 0.9, i); });
      out += kidShow('S', t, 110, 1215, { s: 0.42, start: 0.3, n: 1, bubble: false, look: [8, -4], enter: 'pop' });
      out += kidShow('B', t, 250, 1215, { s: 0.4, start: 0.15, n: 0, bubble: false, look: [8, -4], enter: 'pop' });
      out += head('はれの ひが つづいた あと、あめが ポツポツ', t, cue(0) + 0.3, cue(1) - 0.1, C.blueUi, 38);
      out += head('つちっぽい「あめの におい」', t, cue(1) + 0.2, cue(2) - 0.1, RS.smellDk, 46);
      out += head('この におい、どこから？', t, cue(2) + 0.2, 1e9, C.redUi, 48);
      return out;
    },
    // 2. 雨の水そのものには、ほとんどにおいがない → においのもとは地面
    water(t) {
      const GY = 1050;
      let out = `<rect width="${W}" height="1920" fill="#e8f3f9"/>` + cloudG(200, 580, 0.9, 0.7) + cloudG(900, 560, 1.0, 0.7) + rain(t, 10, { x0: 0, x1: W, y0: 520, y1: GY, sp: 600, o: 0.6, len: 28 });
      out += ground(GY, { seed: 9, y1: 1920, n: 50 });
      out += pop(drop(0, 0, 4.4) + `<circle cx="-34" cy="60" r="9" fill="${C.ink}"/><circle cx="34" cy="60" r="9" fill="${C.ink}"/><path d="M -18 92 Q 0 106 18 92" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`, t, 0.2, 330, 780);
      out += plate(330, 1000 - 6, 'あめの みず', prog(t, 0.5, 0.4), { col: C.blueUi, size: 44 });
      const nO = prog(t, cueF(0, 0.45), 0.4);
      out += g(wisp(-50, 60, t, 1.4, 0.5, 0) + wisp(20, 60, t, 1.4, 0.5, 1) + wisp(90, 60, t, 1.4, 0.5, 2), { x: 720, y: 760, o: nO });
      out += xmark(740, 700, prog(t, cueF(0, 0.7), 0.3), 0.9);
      const gO = prog(t, cue(1) + 0.2, 0.5);
      if (gO > 0) {
        const b = Math.sin(t * 5) * 10;
        out += `<rect x="30" y="${GY - 14}" width="1020" height="160" rx="30" fill="none" stroke="${RS.smell}" stroke-width="10" opacity="${gO * (0.6 + 0.4 * Math.sin(t * 6))}"/>`;
        out += smellUp(t, 540, GY + 20, 18, { w: 900, h: 220, o: gO, seed: 2 });
        out += g(`<path d="M 0 0 L 0 150 M -40 108 L 0 156 L 40 108" fill="none" stroke="${RS.smellDk}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 740, y: 860 + b, o: gO });
      }
      out += head('あめの みずには においが ほとんど ない', t, cue(0) + 0.3, cue(1) - 0.1, C.blueUi, 38);
      out += head('においの もとは じめんに ある', t, cue(1) + 0.2, 1e9, RS.smellDk, 44);
      return out;
    },
    // 3. 雨のにおいの中心は「ゲオスミン」 → 土の中で、かれた草や葉を分解している放線菌が作る
    geosmin(t) {
      const GY = 560, LX = 420, LY = 930, LR = 240;
      let out = `<rect width="${W}" height="1920" fill="#e8f3f9"/>` + ground(GY, { seed: 4, n: 90, y1: 1920 });
      [[90, 546, 0.9, 12], [250, 556, 0.7, -20], [620, 550, 0.9, 8], [820, 556, 0.8, -14], [990, 548, 0.8, 24]].forEach(([x, y, s, r], i) => { out += leaf(x, y, s, r, i % 2 ? '#c79a4c' : '#a9783e'); });
      const lO = prog(t, 0.2, 0.5);
      let L = `<clipPath id="lensv"><circle cx="${LX}" cy="${LY}" r="${LR}"/></clipPath><g clip-path="url(#lensv)"><rect x="${LX - LR}" y="${LY - LR}" width="${LR * 2}" height="${LR * 2}" fill="${RS.soilDk}"/>`;
      for (let i = 0; i < 24; i++) L += `<circle cx="${(LX - LR + rnd(i, 41) * LR * 2).toFixed(1)}" cy="${(LY - LR + rnd(i, 42) * LR * 2).toFixed(1)}" r="${(16 + rnd(i, 43) * 20).toFixed(1)}" fill="${RS.soil}" opacity="0.55"/>`;
      L += leaf(LX + 80, LY + 140, 2.4, -18, '#b98a4a');
      L += germ(LX - 80, LY - 70, 1.15, t, 0) + germ(LX + 95, LY + 5, 1.0, t, 1) + germ(LX - 50, LY + 105, 0.95, t, 2);
      L += smellUp(t, LX, LY + 40, 14, { w: 340, h: 280, o: prog(t, cueF(0, 0.3), 0.6), seed: 7, r: 12 });
      L += `</g><circle cx="${LX}" cy="${LY}" r="${LR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/><rect x="${LX + LR * 0.74}" y="${LY + LR * 0.74 - 15}" width="130" height="30" rx="15" fill="${C.ochre}" transform="rotate(45 ${LX + LR * 0.74} ${LY + LR * 0.74})"/>`;
      out += g(L, { o: lO });
      out += g(`<path d="M ${LX - 50} ${GY + 30} L ${LX - 130} ${LY - LR + 25} M ${LX + 50} ${GY + 30} L ${LX + 130} ${LY - LR + 25}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 10" opacity="0.7"/>`, { o: lO });
      out += plate(LX, GY + 50, 'つちの なか', prog(t, 0.4, 0.4), { col: RS.soilDk, size: 38 });
      const gO = prog(t, cueF(0, 0.45), 0.4);
      out += g(`<rect x="-200" y="-60" width="400" height="120" rx="30" fill="${RS.smell}" filter="url(#shadow)"/>` + ctext(0, 2, 'ゲオスミン', { size: 64, w: 900, fill: '#fff' }), { x: 840, y: 700, o: gO, s: lerp(0.9, 1, back(gO)) });
      out += g(`<line x1="840" y1="760" x2="${LX + 120}" y2="${LY - 110}" stroke="${RS.smellDk}" stroke-width="6" stroke-linecap="round"/><circle cx="${LX + 120}" cy="${LY - 110}" r="10" fill="${RS.smellDk}"/>`, { o: gO });
      out += tag(700, 1225, 'ほうせんきん（さいきんの なかま）', LX + 95, LY + 5, prog(t, cueF(1, 0.45), 0.4), { col: '#7b5f24', size: 36 });
      out += head('あめの においの ちゅうしん「ゲオスミン」', t, cue(0) + 0.3, cue(1) - 0.1, RS.smellDk, 38);
      out += head('かれた くさや はを ぶんかいする さいきん', t, cue(1) + 0.2, cueF(1, 0.6), C.accent, 38);
      out += head('つちの なかの さいきんが つくる', t, cueF(1, 0.6) + 0.05, 1e9, '#7b5f24', 42);
      return out;
    },
    // 4. 雨つぶの中に空気のあわ → あわはのぼってパチン → 小さなつぶがシュワッと空気へ
    bubbles(t) {
      const GY = 1010, CX = 540, RX = 380, RY = 230;
      const BV = [[370, 20], [460, 24], [540, 18], [630, 25], [715, 19]];
      const topY = x => GY - RY * Math.sqrt(Math.max(0, 1 - Math.pow((x - CX) / RX, 2)));
      let out = `<rect width="${W}" height="1920" fill="#e8f3f9"/>` + cloudG(180, 600, 0.9, 0.6) + cloudG(920, 580, 1.0, 0.6);
      out += grains(GY, 1920);
      for (let i = 0; i < 22; i++) out += `<circle cx="${(30 + i * 48 + rnd(i, 61) * 14).toFixed(1)}" cy="${(GY + 30 + rnd(i, 62) * 100).toFixed(1)}" r="8" fill="${RS.smell}" stroke="#fff" stroke-width="2"/>`;
      const fall = prog(t, cue(0) + 0.1, 0.9), dome = prog(t, cue(0) + 1.0, 0.35);
      if (dome <= 0) out += drop(CX, lerp(420, GY - 150, fall * fall), 5.2);
      else {
        const k = lerp(0.55, 1, back(dome));
        out += `<path d="M ${(CX - RX * k).toFixed(1)} ${GY} A ${(RX * k).toFixed(1)} ${(RY * (2 - k)).toFixed(1)} 0 0 1 ${(CX + RX * k).toFixed(1)} ${GY} Z" fill="${RS.waterL}" fill-opacity="0.88" stroke="${RS.water}" stroke-width="8"/>`;
        out += `<path d="M ${CX - 240} ${GY - 150} Q ${CX - 145} ${GY - 212} ${CX - 30} ${GY - 220}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.8"/>`;
      }
      const bIn = cueF(0, 0.55), rise0 = cue(1) + 0.2, riseD = Math.max(1.2, (cueE(1) - cue(1)) * 0.55), popT = rise0 + riseD;
      BV.forEach(([x, r], i) => {
        const a = prog(t, bIn + i * 0.25, 0.4); if (a <= 0) return;
        const rk = eio(prog(t, rise0 + i * 0.06, riseD - 0.1)), y0 = GY - r - 6, y1 = topY(x) + r * 0.3, y = lerp(y0, y1, rk);
        const pp = prog(t, popT + i * 0.06, 0.35);
        if (pp <= 0) out += `<circle cx="${(x + Math.sin(t * 6 + i) * 4 * rk).toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * back(a)).toFixed(1)}" fill="#fff" stroke="${RS.water}" stroke-width="5"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="${RS.waterL}"/>`;
        else if (pp < 1) out += `<circle cx="${x}" cy="${y1.toFixed(1)}" r="${(r + 40 * pp).toFixed(1)}" fill="none" stroke="${RS.water}" stroke-width="6" opacity="${(1 - pp).toFixed(2)}"/>`;
      });
      if (t > popT + 0.5) for (let i = 0; i < 10; i++) {
        const f = ((t - popT) * 0.55 + rnd(i, 71)) % 1, x = CX - 270 + rnd(i, 72) * 540, yT = topY(x) + 14;
        out += `<circle cx="${(x + Math.sin(f * 9 + i) * 5).toFixed(1)}" cy="${lerp(GY - 14, yT, f).toFixed(1)}" r="${(8 + rnd(i, 73) * 6).toFixed(1)}" fill="#fff" stroke="${RS.water}" stroke-width="4" opacity="${Math.min(1, (1 - f) * 5).toFixed(2)}"/>`;
      }
      const pk = prog(t, popT, 0.3);
      out += g(ctext(0, 0, 'パチン！', { size: 70, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="12" paint-order="stroke"` }), { x: 860, y: 680, o: win(t, popT, cue(2) + 0.3, 0.25), s: lerp(1.3, 1, eo(pk)) });
      if (t > popT) for (let i = 0; i < 40; i++) {
        const b0 = popT + (i % 5) * 0.06 + Math.floor(i / 5) * 0.34, T = 2.6;
        if (t < b0) continue;
        const first = t - b0 < T, age = (t - b0) % T;
        const x0 = first ? BV[i % 5][0] : CX - 270 + rnd(i, 81) * 540, y0 = topY(x0);
        const vx = (rnd(i, 82) - 0.5) * 220, vy = 190 + rnd(i, 83) * 90, px = x0 + vx * age * 0.6, py = y0 - vy * age + 40 * age * age, o = clamp(1 - age / T) * Math.min(1, age * 8);
        out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(8 + rnd(i, 84) * 5).toFixed(1)}" fill="${RS.smell}" stroke="${RS.waterL}" stroke-width="4" opacity="${o.toFixed(2)}"/>`;
      }
      out += tag(300, 1225, 'すきまの ある じめん', 330, GY + 50, win(t, cue(0) + 1.2, cue(1) + 0.3, 0.35), { col: RS.soilDk, size: 38 });
      out += tag(820, 620, 'くうきの あわ', 715, GY - 30, win(t, bIn + 0.6, cue(1) + 0.4, 0.35), { col: C.blueUi, size: 38 });
      out += tag(840, 1225, 'においの つぶ', 760, GY - 160, prog(t, cueF(2, 0.35), 0.4), { col: RS.smellDk, size: 38 });
      out += head('あめつぶの なかに くうきの あわ', t, cue(0) + 0.3, cue(1) - 0.1, C.blueUi, 42);
      out += head('あわが のぼって パチン！', t, cue(1) + 0.2, cue(2) - 0.1, C.red, 46);
      out += head('ちいさな つぶが くうきへ シュワッ', t, cue(2) + 0.2, 1e9, RS.smellDk, 42);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#e8f3f9"/>` + ground(1090, { seed: 9, y1: 1920, n: 50 });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big('あめの においは', 76, C.ink), { x: 540, y: 620, o: prog(t, 0.3, 0.3) });
    out += g(big('じめんから でて くる！', 76, RS.smellDk), { x: 540, y: 750, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 880);
    out += smellUp(t, 540, 1110, 16, { w: 700, h: 160, o: prog(t, 0.9, 0.5), seed: 3 });
    [[380, 0], [540, 1], [700, 2]].forEach(([x, i]) => { out += wisp(x, 1080, t, 1.1, prog(t, 1.0 + i * 0.2, 0.4), i); });
    return out;
  },
};
})();
