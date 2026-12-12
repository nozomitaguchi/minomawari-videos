// ひこうき ショート：縦の画面（1080×1920）用。道具（旅客機・滑走路・つばさの切り口・空気の流れ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
// 空と滑走路（y 400〜）。X は進んだ道のり（しまもようが流れる）
const RY = 1000;
function field(id, X = 0) {
  let o = skyRect(id, 0, { y: 0, h: RY });
  [[200, 560, 0.8], [760, 480, 0.6], [1250, 620, 0.9]].forEach(([x, y, s]) => { o += cloud(((x + X * 0.06) % 1500 + 1500) % 1500 - 200, y, s, '#fff', 0.85); });
  o += `<rect x="0" y="${RY - 50}" width="1080" height="60" fill="#9fcf8e"/>`;
  o += `<rect x="0" y="${RY}" width="1080" height="100" fill="${AC.road}"/><rect x="0" y="${RY}" width="1080" height="6" fill="#aab0b5"/>`;
  for (let i = 0; i < 7; i++) { const x = ((i * 220 + X) % 1540 + 1540) % 1540 - 230; o += `<rect x="${x.toFixed(1)}" y="${RY + 44}" width="120" height="12" rx="3" fill="#f4f4ee"/>`; }
  o += `<rect x="0" y="${RY + 100}" width="1080" height="820" fill="#d9dde0"/>`;
  return o;
}
const lab = (x, y, s, col, o, size = 44) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${col}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${s}</text>`, { x, y, o });

window.SHORT = {
  words: ['重く', 'ふわっと', '浮き上がります', 'エンジン', 'つばさ', '時速270キロ', '上回った', '下向きに', '反動', '上へ', '弱く', '強く', '押し上げられる'],
  capMax: 11,
  override: {
    // 1. 空港の飛行機は、とても重い。それなのに、走ると、ふわっと浮く
    hook(t) {
      const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1;
      let out = field('skh');
      const S = 1.0, GY = RY - 89 * S;
      const p = prog(t, c1 - 0.2, d1 * 0.85), q = clamp((p - 0.5) / 0.5), after = Math.max(0, t - (c1 - 0.2 + d1 * 0.85));
      const px = 740 - 50 * eo(prog(t, 0.3, c1 - 0.5)) - 560 * p * p - 30 * after, py = GY - 380 * Math.pow(q, 1.5) - 10 * after, pr = 13 * eio(clamp(q * 2.5));
      if (p > 0.05 && q < 0.6) for (let i = 0; i < 4; i++) out += `<line x1="${px + 240 + i * 40}" y1="${py - 30 + i * 20}" x2="${px + 240 + i * 40 + 110 * p}" y2="${py - 30 + i * 20}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${0.75 * p * (1 - q / 0.6)}"/>`;
      out += `<ellipse cx="${px}" cy="${RY + 6}" rx="${190 * (1 - q * 0.5)}" ry="${10 * (1 - q * 0.5)}" fill="#3d4247" opacity="${0.3 * (1 - q * 0.8)}"/>`;
      out += plane(px, py, S, { gear: 1 - prog(q, 0.55, 0.35), r: pr });
      const hv = c0 + (cueE(0) - c0) * 0.5;
      out += pop(badge('とても おもい', { fill: AC.weight, size: 50, pad: 40 }), t, hv, 760, 700, { end: c1 - 0.1 });
      out += arrow(760, 750, 760, 840, AC.weight, 16, win(t, hv + 0.3, c1 - 0.1, 0.25));
      out += pop(BIG('ふわっ', 110, AC.lift), t, c1 + d1 * 0.75, 540, 520);
      const up = q > 0.05;
      for (let i = 0; i < 12; i++) out += `<rect x="${20 + i * 90}" y="1150" width="10" height="100" fill="#6b7780"/>`;
      out += `<rect x="0" y="1146" width="1080" height="10" rx="5" fill="#6b7780"/>`;
      out += kidShow('B', t, 280, 1250, { s: 0.45, start: 0, n: 0, look: up ? [-2, -9] : [8, -3], eyes: up ? 'wide' : 'open', side: 'right', size: 42 });
      out += kidShow('S', t, 440, 1250, { s: 0.45, start: 0, n: 1, bubble: false, look: up ? [-2, -9] : [8, -3], eyes: up ? 'wide' : 'open' });
      return out;
    },
    // 2. 前へ進めるのはエンジン、持ち上げるのはつばさ。時速270キロまで走って、持ち上げる力が重さを上回ると浮く
    speed(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3), d3 = cueE(3) - c3;
      const t1 = c2 + 0.3, tL = c3 + d3 * 0.62, f = prog(t, t1, tL - t1), dt = Math.max(0, t - t1), T = tL - t1, VM = 2000;
      const X = t < t1 ? 0 : t < tL ? VM * dt * dt / (2 * T) : VM * T / 2 + VM * (t - tL), lq = eo(prog(t, tL, 1.3));
      let out = field('sks', X);
      const S = 1.3, PX = 560, PY = RY - 89 * S - 220 * lq, pr = 9 * eio(prog(t, tL - 0.5, 1.5));
      if (f > 0.02) for (let i = 0; i < 10; i++) { const y = 560 + (i * 53) % 360, len = 60 + 220 * f, x = ((i * 337 + X * 1.15) % 1500 + 1500) % 1500 - 250; out += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${(x + len).toFixed(1)}" y2="${y}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${0.55 * Math.min(1, f * 3)}"/>`; }
      out += `<ellipse cx="${PX}" cy="${RY + 6}" rx="${260 * (1 - lq * 0.4)}" ry="${12 * (1 - lq * 0.4)}" fill="#3d4247" opacity="${0.32 * (1 - lq * 0.6)}"/>`;
      out += plane(PX, PY, S, { gear: 1, r: pr });
      // エンジン と つばさ
      const eO = win(t, c0 + 0.4, c2 - 0.1, 0.3), wO = win(t, c0 + 2.2, c2 - 0.1, 0.3);
      out += arrow(PX - 140, PY + 68, PX - 400, PY + 68, AC.thrust, 18, eO) + lab(230, PY - 40, 'エンジン：まえへ', AC.thrust, eO, 42);
      out += arrow(PX + 10, PY + 30, PX + 10, PY - 220, AC.lift, 22, wO) + lab(PX + 10, PY - 260, 'つばさ：もちあげる', AC.lift, wO, 46);
      // おもさ と もちあげる ちから
      const fO = prog(t, c2 + 0.2, 0.4), LL = 190 * f * f;
      out += arrow(PX + 150, PY - 30, PX + 150, PY + 130, AC.weight, 18, fO * (1 - lq)) + lab(PX + 270, PY + 80, 'おもさ', AC.weight, fO * (1 - lq));
      out += arrow(PX - 30, PY - 60, PX - 30, PY - 60 - LL, AC.lift, 20, fO) + lab(PX - 30, PY - 100 - LL, 'もちあげる ちから', AC.lift, fO * prog(f, 0.25, 0.2) * (1 - prog(t, tL - 0.3, 0.3)));
      const sO = prog(t, c2 + 0.1, 0.4) * (1 - prog(t, tL + 0.3, 0.4));
      if (sO > 0) out += g(card(560, 160) + `<text x="0" y="6" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${C.blueUi}"><tspan font-size="46" fill="${C.ink}">じそく </tspan>${Math.round(270 * f)}<tspan font-size="50" fill="${C.ink}"> キロ</tspan></text>`, { x: 540, y: 500, o: sO });
      out += pop(badge('もちあげる ちから ＞ おもさ', { fill: AC.lift, size: 46, pad: 38 }), t, tL - 0.1, 540, 1170);
      out += pop(BIG('ういた！', 90, AC.lift), t, tL + 0.5, 830, 680);
      out += kidShow('S', t, 980, 1250, { s: 0.42, start: cue(1) - 0.6, end: c2 + 0.4, n: 0, side: 'left', size: 42 });
      return out;
    },
    // 3. つばさは空気を下へ曲げる → 反動で上へ。上は押す力が弱く、下は強い → 押し上げられる
    turn(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3);
      let out = BG('#eef6fb', '#dcecf7');
      const W = { cx: 540, cy: 780, c: 560, tilt: 8 };
      out += flowLines(t, W, { x0: 0, x1: 1080, rev: lerp(0, 1100, eo(prog(t, 0.3, 2.0))), w: 5 });
      const pO = win(t, c2 + 0.2, 1e9, 0.4);
      if (pO > 0) out += g(`<ellipse cx="520" cy="640" rx="280" ry="70" fill="#bfe0f5" opacity="0.6" filter="url(#soft)"/><ellipse cx="540" cy="880" rx="280" ry="66" fill="#ffc9a3" opacity="0.75" filter="url(#soft)"/>`, { o: pO });
      out += pop(airfoil(0, 0, W.c, W.tilt), t, 0.2, W.cx, W.cy);
      out += pop(badge('つばさの きりくち', { fill: '#6f8392', size: 38, pad: 30 }), t, 0.5, 540, 470, { end: c0 + 1.4 });
      out += pop(badge('まえから きた くうき', { fill: AC.airD, size: 40, pad: 30 }), t, c0 + 0.2, 250, 1130, { end: c1 - 0.1 }) + arrow(60, 1060, 220, 1060, AC.airD, 12, win(t, c0 + 0.5, c1 - 0.1, 0.3));
      out += pop(badge('したむきに まがる', { fill: AC.airD, size: 44, pad: 34 }), t, c0 + d0 * 0.55, 760, 1210, { end: c1 - 0.1 });
      out += arrow(860, 930, 960, 1020, AC.airD, 16, win(t, c0 + d0 * 0.55 + 0.3, c1 - 0.1, 0.3));
      const a1 = win(t, c1 + 0.2, c2 - 0.1, 0.3), a2 = win(t, c1 + d1 * 0.5, c2 - 0.1, 0.3);
      out += arrow(800, 900, 800, 1060, AC.airD, 22, a1) + g(badge('くうきを したへ おす', { fill: AC.airD, size: 40, pad: 30 }), { x: 760, y: 1150, o: a1 });
      out += arrow(480, 730, 480, 560, AC.lift, 22, a2) + g(badge('つばさは うえへ おしかえされる', { fill: AC.lift, size: 40, pad: 30 }), { x: 540, y: 470, o: a2 });
      if (pO > 0) {
        let p = '';
        for (let i = 0; i < 5; i++) { const x = 340 + i * 90; p += arrow(x, 600 + i * 5, x, 628 + i * 5, '#5a9fd0', 8, 1); p += arrow(x + 20, 950 + i * 8, x + 20, 880 + i * 8, '#e8742c', 12, prog(t, c2 + d2 * 0.55, 0.4)); }
        p += g(badge('うえ：おす ちからが よわい', { fill: '#4d93c6', size: 40, pad: 30 }), { x: 540, y: 470, o: win(t, c2 + 0.2, c3 - 0.1, 0.3) });
        p += g(badge('した：おす ちからが つよい', { fill: '#e8742c', size: 40, pad: 30 }), { x: 540, y: 1130, o: prog(t, c2 + d2 * 0.55, 0.4) * (1 - prog(t, c3, 0.3)) });
        out += g(p, { o: pO });
      }
      const l3 = win(t, c3 + 0.1, 1e9, 0.3);
      out += arrow(860, 840, 860, 560, AC.lift, 34, l3) + g(badge('うえへ おしあげられる！', { fill: AC.lift, size: 48, pad: 38 }), { x: 540, y: 1150, o: l3 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('つばさが くうきを したへ まげて', 58), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('おしあげられる！', 104, AC.lift), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'かみひこうきは ひとの かおに むけないでね', { size: 36, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 100, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
