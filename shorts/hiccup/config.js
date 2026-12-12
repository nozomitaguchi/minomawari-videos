// しゃっくり ショート：縦の画面（1080×1920）用。道具（からだの図・おうかくまく・のどのとびら・ヒック！のふきだし）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['ヒック', 'おうかくまく', 'かってに', 'ピクッ', 'ヒュッ', 'とびら', 'パタン', 'せき止められます', 'すうとき'],
  capMax: 11,
  override: {
    // 1. ごはんのあと、急に「ヒック」
    hook(t) {
      let out = BG('#fff1de', '#ffe4c2') + `<rect y="1180" width="1080" height="740" fill="#f2d3a3"/><rect y="1172" width="1080" height="14" fill="#e3bb85"/>`;
      const H = [at(0, 0.78), at(1, 0.5), at(1, 0.82), at(3, 0.45)];
      const jk = H.reduce((a, h) => Math.max(a, jerk(t, h)), 0), act = H.some(h => t > h - 0.05 && t < h + 0.55);
      out += `<g transform="translate(0 ${-jk * 44})">${kidShow('B', t, 400, 1250, { s: 1.0, start: 0, n: 1, enter: 'pop', bubble: false, eyes: act ? 'wide' : 'open', mouth: act ? 'o' : 'smile' })}</g>`;
      H.forEach((h, i) => { out += hicPop(t, h, 720 - (i % 2) * 40, 560 + (i % 2) * 90, { r: 100, rot: i % 2 ? 6 : -8 }); });
      out += kidShow('S', t, 880, 1250, { s: 0.7, start: 0.3, n: 0, side: 'left', look: [-8, -2] });
      return out;
    },
    // 2. おうかくまくが、かってにピクッ → 空気がヒュッ
    spasm(t) {
      let out = BG('#eef6ff', '#dcecff');
      const BX = 540, BY = 830, BS = 0.85, bpt = (x, y) => [BX + x * BS, BY + y * BS];
      const TH = [at(0, 0.72), at(1, 0.55), cue(1) + (cueE(1) - cue(1)) + 0.6];
      const sp = TH.reduce((a, h) => Math.max(a, spike(t - h)), 0);
      const base = 0.3 - 0.3 * Math.cos(t * 1.8), fl = Math.sin(t * 1.8) * (1 - sp);
      const d = lerp(base, 1.06, sp);
      const rush = TH.reduce((a, h) => Math.max(a, win(t, h - 0.02, h + 0.5, 0.1)), 0);
      out += g(body(NOW.t, { d, hot: sp, glow: win(t, 0.6, at(0, 0.7), 0.3), eyes: sp > 0.3 ? 'wide' : 'open', mouth: sp > 0.3 ? 'o' : 'smile' }) + airDots(NOW.t, { dir: 1, amt: rush, speed: 1.9, n: 20 }) + airDots(NOW.t, { dir: 1, amt: clamp(fl) * 0.9 * (rush > 0 ? 0 : 1) }) + airDots(NOW.t, { dir: -1, amt: clamp(-fl) * 0.9 * (rush > 0 ? 0 : 1) }), { x: BX, y: BY, s: BS, o: prog(t, 0.1, 0.4) });
      const [px, py] = bpt(-150, domeY(-150, 0.2));
      out += pointer(200, 1180, px, py, HC.dia, win(t, 0.8, at(0, 0.7), 0.3)) + g(badge('おうかくまく', { fill: HC.dia, size: 48, pad: 34 }), { x: 230, y: 1190, o: win(t, 0.8, at(0, 0.7), 0.3) });
      TH.forEach((h, i) => {
        const [jx, jy] = bpt(250, 215);
        out += hicPop(t, h, 900, 960, { r: 70, str: 'ピクッ！', fill: '#ffe0d8', col: HC.hot, hold: 0.7, rot: 6 });
        if (i >= 1) { const [ax, ay] = bpt(300, -330); out += hicPop(t, h + 0.05, ax - 60, ay + 30, { r: 62, str: 'ヒュッ', fill: '#dcebfb', col: HC.in, hold: 0.6, rot: -6 }); }
      });
      out += pop(badge('かってに ピクッ！', { fill: HC.hot, size: 56, pad: 44 }), t, at(0, 0.72) + 0.1, 540, 1200);
      return out;
    },
    // 3. のどのおくの とびらが パタン → 「ヒック」。すうときに鳴る
    glottis(t) {
      let out = BG('#fff3f0', '#ffe3dc');
      const GX = 200, GY = 900, GS = 0.48, ZX = 660, ZY = 790;
      const T1 = at(1, 0.8), R1 = cue(3) - 0.5, T2 = at(3, 0.62), R2 = cue(5) + 0.2, T3 = at(5, 0.85);
      const EV = [[T1, R1], [T2, R2], [T3, 1e9]];
      const slam = x => clamp(x / 0.07);
      const gl = t < T1 ? 0 : t < R1 ? slam(t - T1) : t < T2 ? 1 - prog(t, R1, 0.4) : t < R2 ? slam(t - T2) : t < T3 ? 1 - prog(t, R2, 0.4) : slam(t - T3);
      const sp = EV.reduce((a, [h]) => Math.max(a, spike(t - (h - 0.25))), 0);
      const d = lerp(0.14 + 0.12 * Math.sin(t * 1.6), 1.06, sp);
      const rushA = EV.reduce((a, [h]) => Math.max(a, win(t, h - 0.27, h + 0.25, 0.08)), 0);
      const [nx, ny] = [GX, GY + DOOR_Y * GS];
      const zo = prog(t, cue(0) + 0.3, 0.5);
      out += `<g opacity="${zo * 0.8}"><line x1="${nx}" y1="${ny}" x2="${ZX - 180}" y2="${ZY - 220}" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 10"/><line x1="${nx}" y1="${ny}" x2="${ZX - 180}" y2="${ZY + 220}" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 10"/></g>`;
      out += g(body(NOW.t, { d, hot: sp, gl, doorGlow: prog(t, cue(0) + 0.3, 0.4) * 0.9, eyes: sp > 0.3 ? 'wide' : 'open', mouth: sp > 0.3 ? 'o' : 'smile' }) + airDots(NOW.t, { dir: 1, amt: rushA, speed: 1.9, n: 20, stopAt: gl > 0.5 ? 0.58 : 1 }), { x: GX, y: GY, s: GS });
      let inner = '';
      const calm = EV.reduce((a, [h, r]) => Math.min(a, 1 - win(t, h - 0.45, r + 0.2, 0.15)), 1);
      if (calm > 0) for (let i = 0; i < 9; i++) { const y = -330 + ((t * 150 + i * 73) % 660); inner += zdot((rnd(i, 5) - 0.5) * 130, y, calm * 0.9); }
      EV.forEach(([h, rel], e) => {
        if (t < h - 0.32 || t > rel + 0.1) return;
        const fo = 1 - prog(t, rel - 0.35, 0.3);
        for (let i = 0; i < 24; i++) {
          const ts = h - 0.3 + i * 0.012, y0 = -330 - (i % 5) * 16, yf = x => y0 + 1500 * (x - ts);
          if (t < ts) continue;
          const x = (rnd(i + e * 31, 1) - 0.5) * 176, yh = yf(h);
          let y = yf(t), jx = 0;
          if (yh < -40) { const lim = Math.max(yh, -52 - rnd(i, 3) * 190); if (y >= lim) { y = lim + Math.sin(t * 26 + i) * 3; jx = Math.sin(t * 22 + i * 2) * 3; } }
          if (y > 330) continue;
          inner += zdot(x + jx, y, fo);
        }
      });
      const ar = prog(t, cue(5) + 0.4, 0.4);
      if (ar > 0) inner += g(`<path d="M 0 -60 L 0 40 M -34 6 L 0 44 L 34 6" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="M 0 -60 L 0 40 M -34 6 L 0 44 L 34 6" fill="none" stroke="${HC.in}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`, { y: -190 + Math.sin(t * 5) * 8, o: ar });
      out += g(pipeZoom(gl, inner), { x: ZX, y: ZY, s: Math.max(back(zo), 0.001) * 0.95, o: zo });
      EV.forEach(([h]) => { const k = prog(t, h, 0.3); if (k > 0 && k < 1) out += `<g transform="translate(${ZX} ${ZY})" opacity="${1 - k}"><path d="M -150 -40 l -40 -26 M 150 -40 l 40 -26 M -160 0 l -50 0 M 160 0 l 50 0" stroke="${HC.door}" stroke-width="10" stroke-linecap="round" transform="scale(${1 + k * 0.25})"/></g>`; });
      const l0 = win(t, cue(0) + 1.0, cue(1) - 0.1, 0.3);
      if (l0 > 0) out += g(badge('とびらの ような すきま', { fill: HC.door, size: 46, pad: 34 }), { x: 600, y: 450, o: l0 });
      out += hicPop(t, T1, 880, 470, { r: 80, str: 'パタン！', fill: '#ffd2c6', col: HC.door, hold: Math.max(0.8, cue(3) - 0.5 - T1), rot: 5 });
      out += pop(badge('くうきが せきとめられる', { fill: HC.in, size: 44, pad: 32 }), t, cue(2) + 0.3, 600, 1170, { end: cue(3) - 0.4 });
      out += hicPop(t, T2, 860, 500, { r: 110, hold: Math.max(1.0, cue(5) - 0.3 - T2), rot: -6 });
      out += kidShow('K', t, 960, 1250, { s: 0.45, start: cue(4) - 0.8, end: cue(5) + 0.3, n: 0, side: 'left', size: 40 });
      out += pop(`<rect x="-220" y="-52" width="440" height="104" rx="26" fill="#fff" filter="url(#shadow)"/>` + text(-40, 2, 'はく とき', { size: 44, w: 900, fill: HC.out }) + g(cross(0, 0, 0.34), { x: 150 }), t, at(5, 0.35), 300, 1180);
      out += pop(`<rect x="-220" y="-56" width="440" height="112" rx="28" fill="${HC.in}" filter="url(#shadow)"/>` + text(-40, 2, 'すう とき', { size: 52, w: 900, fill: '#fff' }) + `<circle cx="150" cy="0" r="30" fill="none" stroke="#fff" stroke-width="10"/>`, t, at(5, 0.6), 790, 1180);
      out += hicPop(t, T3, 860, 500, { r: 90, hold: 9, rot: -6 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('おうかくまくが ピクッ', 76, HC.dia), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('とびらが パタン！', 104, HC.door), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(60, 4, 'ひとを おどかしたり しないでね', { size: 44, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 150, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
