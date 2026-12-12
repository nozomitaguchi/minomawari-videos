// 吸盤 ショート：縦の画面（1080×1920）用。道具（きゅうばん・手・まど・ざらざらのかべ・くうきのつぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;

window.SHORT = {
  words: ['ピタッ', 'ポロッ', 'のりもない', '空気', 'シューッ', 'もとの形', 'ぴったり', '入ってこられません', 'うすく', '強く', '弱く', '押しつけられて'],
  capMax: 11,
  override: {
    // 1. つるつるの窓にはピタッ、ざらざらの壁ではポロッ
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = BG('#fff1f3', '#ffe0e6') + `<rect y="1180" width="1080" height="740" fill="#efe6d2"/>`;
      const PW = 440, PH = 520, PY = 500, WX = 60, RX = 580, CYc = 720, CR = 90;
      out += glassPanel(WX, PY, PW, PH) + roughPanel(RX, PY, PW, PH, 3, 90);
      out += pop(badge('つるつるの まど', { fill: C.blueUi, size: 40, pad: 30 }), t, 0.3, WX + PW / 2, 440) + pop(badge('ざらざらの かべ', { fill: '#8a775a', size: 40, pad: 30 }), t, 0.5, RX + PW / 2, 440);
      const p0 = frac(0, 0.5);
      out += `<clipPath id="hkL"><rect x="0" y="400" width="540" height="860"/></clipPath><g clip-path="url(#hkL)">${pressFront(t, c0 + 0.1, p0, frac(0, 0.72), WX + PW / 2, CYc, CR, { dir: -1 })}</g>`;
      out += g(BIG('ぎゅっ', 56, C.muted), { x: WX + PW / 2, y: 590, o: win(t, p0 - 0.1, p0 + 0.9, 0.2) });
      out += pop(BIG('ピタッ！', 84, Q.cupD), t, frac(0, 0.78), WX + PW / 2, 900, { end: cueE(3) + 0.4 });
      const p1 = frac(1, 0.42), f1 = frac(1, 0.7);
      out += `<clipPath id="hkR"><rect x="540" y="400" width="540" height="860"/></clipPath><g clip-path="url(#hkR)">${pressFront(t, c1 - 0.2, p1, frac(1, 0.55), RX + PW / 2, CYc, CR, { fall: f1, floorY: 1180 })}</g>`;
      out += g(BIG('ぎゅっ', 56, '#6b5b40'), { x: RX + PW / 2, y: 590, o: win(t, p1 - 0.1, p1 + 0.9, 0.2) });
      out += pop(BIG('ポロッ', 76, '#6b5b40'), t, f1 + 0.5, RX + PW / 2 + 100, 1080, { end: cueE(3) + 0.4 });
      out += kidShow('S', t, 300, 1250, { s: 0.42, start: 0.3, n: 0, bubble: false, look: [-4, -6] });
      out += kidShow('B', t, 640, 1250, { s: 0.42, start: 0.6, n: 1, side: 'left', size: 40, look: [5, -4] });
      out += pop(badge('のりも ついて いないのに…', { fill: C.ochre, size: 40, pad: 32 }), t, c3 + 0.2, 540, 1220);
      return out;
    },
    // 2. 押すと中の空気が出る → ゴムがもどろうとする → ふちがぴったりで外の空気は入れない → 中の空気はうすい
    push(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG(Q.airBg, '#dcebf7');
      const X0 = 230, CY = 760, R0 = 205, TH = 24;
      const app = eio(prog(t, c0 - 0.4, 0.9)), off = lerp(250, 0, app);
      const pT = c0 + 0.8, pk = eio(prog(t, pT, 1.3)), rel = prog(t, c1 + 0.5, 1.2);
      const d = rel > 0 ? lerp(16, 122, back(rel)) : lerp(150, 16, pk), R = R0 * (1 + 0.07 * (1 - clamp(d / 150))), attached = app >= 0.999;
      let p = airField(t, 260, 430, 1050, 1100, 46, 5, (x, y) => x < X0 + 210 && Math.abs(y - CY) < R0 + 60);
      for (let j = 0; j < 6; j++) {
        const v = (j - 2.5) / 3, sg = v < 0 ? -1 : 1, [jx, jy] = jit(j + 70, t);
        const x = lerp(X0 + 40 + rnd(j, 32) * 150, X0 + 60 + rnd(j, 33) * 420, app), y = lerp(CY + v * R0 * 0.85, CY + sg * (R0 + 50 + rnd(j, 31) * 70), eo(app));
        p += dot(x + jx, y + jy);
      }
      p += wallSlab(X0 - 90, 420, 90, 690);
      const thin = prog(t, c3 + 0.2, 0.8);
      p += g(cupSide(R, d, { th: TH, fillIn: attached ? mix('#dfeaf3', '#ffffff', thin) : null }), { x: X0 + off, y: CY });
      for (let i = 0; i < 12; i++) {
        const v = -0.82 + 1.64 * ((i * 5) % 12 + 0.5) / 12, u = 0.2 + rnd(i, 41) * 0.6, sg = v < 0 ? -1 : 1, [jx, jy] = jit(i + 40, t, 4);
        const A = [X0 + off + 8 + u * Math.max(d, 10) * (1 - v * v) * 0.92, CY + v * (R - TH) * 0.84];
        let q = A;
        if (i >= 3) { const k = eo(clamp((t - (pT + 0.1 + (i - 3) / 9 * 0.95)) / 0.6)); if (k > 0) q = quad(A, [X0 + 12, CY + sg * (R + 16)], [X0 + 60 + rnd(i, 43) * 500, CY + sg * (R + 46 + rnd(i, 44) * 80)], k); }
        p += dot(q[0] + jx, q[1] + jy);
      }
      const hIn = eo(prog(t, c0 - 0.6, 0.5)), hOut = eo(prog(t, c1, 0.7));
      if (hIn > 0 && hOut < 1) p += g(hand(), { x: X0 + off + d + TH + 84 + (1 - hIn) * 1300 + hOut * 1500, y: CY });
      out += p;
      out += pop(badge('まどの ガラス', { fill: C.blueUi, size: 38, pad: 30 }), t, 0.3, 190, 440);
      out += g(BIG('ぎゅっ', 72, C.muted), { x: X0 + 600, y: CY - 160, o: win(t, pT - 0.2, c1, 0.25) });
      const shO = win(t, pT + 0.2, c1 + 0.3, 0.3), shK = eo(prog(t, pT + 0.2, 0.6));
      if (shO > 0) {
        out += arrow(X0 + 24, CY - R - 26, X0 + 140, CY - R - 96, Q.air, 14, shK, shO) + arrow(X0 + 24, CY + R + 26, X0 + 140, CY + R + 96, Q.air, 14, shK, shO);
        out += g(badge('シューッ', { fill: Q.airD, size: 40 }), { x: X0 + 290, y: CY - R - 92, o: shO }) + g(badge('シューッ', { fill: Q.airD, size: 40 }), { x: X0 + 290, y: CY + R + 92, o: shO });
      }
      out += pop(badge('なかの くうきが ふちから でる', { fill: Q.airD, size: 44, pad: 34 }), t, frac(0, 0.45), 540, 1170, { end: c1 - 0.1 });
      const rb = win(t, c1 + 0.4, c2 - 0.1, 0.3);
      if (rb > 0) { const pl = 0.6 + 0.4 * Math.abs(Math.sin(t * 3.2)); [-120, 120].forEach(dy => { out += arrow(X0 + d + TH + 6 - Math.abs(dy) * 0.16, CY + dy, X0 + d + TH + 150 - Math.abs(dy) * 0.16, CY + dy * 1.25, Q.cupD, 14, pl, rb); }); }
      out += pop(badge('ゴムが もとの かたちに もどろうと する', { fill: Q.cupD, size: 38, pad: 30 }), t, c1 + 0.6, 540, 1170, { end: c2 - 0.1 });
      const rm = win(t, c2 + 0.3, c3 - 0.1, 0.3);
      if (rm > 0) {
        const pu = 1 + 0.12 * Math.sin(t * 5);
        [-1, 1].forEach(sg => {
          out += `<circle cx="${X0 + 8}" cy="${CY + sg * (R - 6)}" r="${40 * pu}" fill="none" stroke="${C.ochre}" stroke-width="9" opacity="${rm}"/>`;
          const ph = (t * 0.75 + (sg > 0 ? 0.4 : 0)) % 1, w = 1 - Math.abs(2 * ph - 1), k = eo(w);
          out += dot(lerp(X0 + 190, X0 + 44, k), CY + sg * lerp(R + 190, R + 46, k), 11, rm);
          if (w > 0.86) out += `<circle cx="${X0 + 40}" cy="${CY + sg * (R + 42)}" r="${14 + (w - 0.86) * 160}" fill="none" stroke="${Q.air}" stroke-width="4" opacity="${rm * (1 - (w - 0.86) / 0.14) * 0.9}"/>`;
        });
      }
      out += pop(badge('ふちが ぴったり', { fill: C.ochre, size: 46, pad: 36 }), t, c2 + 0.4, 540, 1130, { end: c3 - 0.1 });
      out += pop(badge('そとの くうきは はいれない', { fill: Q.airD, size: 40, pad: 30 }), t, frac(2, 0.5), 540, 1220, { end: c3 - 0.1 });
      const tn = prog(t, frac(3, 0.5), 0.4);
      if (tn > 0) out += `<path d="M ${X0 + 70} ${CY + 20} L 640 ${CY + 120}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" opacity="${tn}"/><circle cx="${X0 + 70}" cy="${CY + 20}" r="9" fill="${C.ink}" opacity="${tn}"/>`;
      out += pop(badge('なかの くうきは うすい', { fill: C.ink, size: 46, pad: 36 }), t, frac(3, 0.5), 760, CY + 130);
      out += pop(badge('へやは ひろがる', { fill: Q.cupD, size: 42, pad: 32 }), t, c3 + 0.3, 540, 1130) + pop(badge('くうきは すくない まま', { fill: Q.airD, size: 42, pad: 32 }), t, frac(3, 0.25), 540, 1220);
      return out;
    },
    // 3. 外は強く押し、中のうすい空気は弱くしか押し返せない → 壁へ押しつけられる
    air(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG(Q.airBg, '#dcebf7');
      const X0 = 230, CY = 760, R = 215, TH = 24;
      const sqz = t > c2 ? Math.abs(Math.sin((t - c2) * 3)) * 12 * clamp((t - c2) / 0.4) : 0, d = 122 - sqz;
      let b = airField(t, 260, 430, 1050, 1100, 60, 17, (x, y) => (x < X0 + 170 && Math.abs(y - CY) < R + 30));
      b += wallSlab(X0 - 90, 420, 90, 690) + g(cupSide(R, d, { th: TH, fillIn: '#ffffff' }), { x: X0, y: CY });
      const hitO = prog(t, c0 + 0.2, 0.4);
      for (let i = 0; i < 9; i++) {
        const th = (-70 + i * 17.5) * Math.PI / 180, S = [X0 + (d + TH + 14) * Math.cos(th), CY + (R + 6) * Math.sin(th)], P = [S[0] + 190 + rnd(i, 51) * 120, S[1] + Math.sin(th) * 150];
        const ph = (t * 0.9 + rnd(i, 52)) % 1, w = 1 - Math.abs(2 * ph - 1), k = w * w;
        b += dot(lerp(P[0], S[0], k), lerp(P[1], S[1], k), 10, hitO);
        if (w > 0.9) b += `<circle cx="${S[0]}" cy="${S[1]}" r="${12 + (w - 0.9) * 180}" fill="none" stroke="${Q.air}" stroke-width="4" opacity="${hitO * (1 - (w - 0.9) / 0.1) * 0.8}"/>`;
      }
      [[0.35, -0.45], [0.6, 0.1], [0.3, 0.55]].forEach(([u, v], i) => { const ph = (t * 0.45 + i * 0.33) % 1, w = 1 - Math.abs(2 * ph - 1); b += dot(X0 + 14 + (u + w * 0.25) * d * (1 - v * v), CY + v * (R - TH) * 0.84 + Math.sin(t * 1.3 + i) * 8, 10); });
      const ok = eo(prog(t, c0 + 0.5, 0.6)), pl = 0.8 + 0.2 * Math.abs(Math.sin(t * 3.4));
      [[-155, 0.62], [0, 1], [155, 0.62]].forEach(([dy, kx]) => { const ex = X0 + (d + TH) * kx + (dy === 0 ? 96 : 26), ey = CY + dy * 0.9; b += arrow(ex + 250, CY + dy * 1.5, ex, ey, Q.air, 26, ok * pl); });
      const ik = eo(prog(t, c1 + 0.5, 0.5));
      [-70, 70].forEach(dy => { b += arrow(X0 + 22, CY + dy, X0 + 22 + (d - 44) * 0.8, CY + dy, Q.airL, 8, ik * (0.75 + 0.25 * Math.abs(Math.sin(t * 2.2)))); });
      out += b;
      out += pop(badge('そと：つよく おす', { fill: Q.airD, size: 50, pad: 40 }), t, frac(0, 0.35), 720, 470);
      out += pop(badge('なか：よわく おす', { fill: '#6d9fd0', size: 46, pad: 36 }), t, frac(1, 0.3), 330, 1130, { end: frac(2, 0.35) });
      out += pop(BIG('かべへ おしつけられる！', 64, Q.airD), t, frac(2, 0.4), 540, 1150, { end: c3 - 0.5 });
      out += kidShow('S', t, 900, 1250, { s: 0.5, start: c3 - 0.6, n: 0, side: 'left', size: 42 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('まわりの くうきが', 76), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('おしつけている！', 104, Q.airD), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'きゅうばんに ぶらさがったり しないでね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 110, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
