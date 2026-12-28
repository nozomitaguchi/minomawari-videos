// 車と風船 ショート：縦の画面（1080×1920）用に描いた場面。道具（車・おもり・風船・車の中の空気・矢印）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const P = { cx: 510, fy: 1060, s: 0.72 }, GY = P.fy + 162 * P.s;
// 縦の道（車は右へ進む＝けしきが左へ流れる）
function vstreet(off) {
  let o = `<rect width="${W}" height="1920" fill="${BC.sky}"/>`;
  [[200, 560, 0.8], [1100, 620, 0.65]].forEach(([b, y, s]) => { o += cloud(F1(1500 - ((b + off * 0.04) % 1900)), y, s, '#fff', 0.9); });
  [[100, 't'], [520, 'h'], [900, 't'], [1250, 't'], [1650, 'h'], [2000, 't']].forEach(([b, k], i) => {
    const x = F1(1500 - ((b + off) % 2300));
    o += k === 't' ? tree(x, GY + 4, 3.2, i % 2 ? '#5aa85f' : '#3f8f4a') : house(x, GY + 4, 2.4, '#f4ead8', i === 1 ? '#c0624c' : '#5f86a8');
  });
  o += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${BC.road}"/><rect x="0" y="${GY}" width="${W}" height="10" fill="${BC.roadDk}"/>`;
  for (let i = 0; i < 6; i++) { const x = F1(1200 - ((i * 260 + off) % 1560)); o += `<rect x="${x}" y="${GY + 90}" width="120" height="14" rx="7" fill="#fff" opacity="0.8"/>`; }
  return o;
}
const vdrive = (t, o) => vstreet(o.off || 0) + g(carAll(t, o), { x: P.cx, y: P.fy, s: P.s });
const pulse = t => Math.max(0, Math.sin(t * 5)) * 8;

window.SHORT = {
  words: ['ヘリウムの風船', '床につないで', 'どちらへ動く', '後ろにふれます', '取り残される', '前にかたむきました', '反対の向き', '空気にも重さ', '後ろに寄って', 'こみあいます', '後ろからおす力', 'ずっと軽い', '前へ動く'],
  capMax: 11,
  override: {
    // 1. 車の中に風船 → ひもは床につないである → 走りだすと、どちらへ動く？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const ph = Math.sin(t * 1.4) * 3, [bx, by] = balloonAt(P, ph);
      let out = vdrive(t, { ph, showW: false });
      out += tag(300, 700, 'ゆかに つなぐ', P.cx + BX0 * P.s - 6, P.fy - 6, win(t, c1 + 0.3, c2 - 0.2, 0.3), { col: C.blueUi, size: 44 });
      out += head('くるまの なかに ふうせん', t, c0 + 0.4, c1 - 0.2, C.accent, 48);
      out += head('ひもは ゆかに つないで ある', t, c1 + 0.2, c2 - 0.2, C.blueUi, 46);
      out += head('はしりだすと どっちへ？', t, c2 + 0.2, 1e9, C.redUi, 50);
      const qO = prog(t, cueF(2, 0.4), 0.4), p = pulse(t);
      if (qO > 0) {
        out += g(arrowR(80, C.ochre, 16), { x: bx - 76 - p, y: by, r: 180, o: qO }) + g(arrowR(80, C.ochre, 16), { x: bx + 76 + p, y: by, o: qO });
        out += g(ctext(bx - 160, by - 70, 'うしろ？', { size: 42, w: 900, fill: C.ochre }) + ctext(bx + 150, by - 70, 'まえ？', { size: 42, w: 900, fill: C.ochre }), { o: qO });
      }
      return out;
    },
    // 2. 走りだすと、おもりは後ろにふれる → 止まったままでいようとして、取り残される
    weight(t) {
      const c0 = cue(0), c1 = cue(1), ts = c0 + 0.9, x = Math.max(0, t - ts), k = lean(t, ts), th = 24 * k;
      let out = vdrive(t, { off: 45 * x * x, th, showB: false });
      const [wx, wy] = weightAt(P, th), p = pulse(t);
      out += tag(560, 690, 'おもり', wx + 26, wy, win(t, c0 + 0.1, ts + 0.6, 0.3), { size: 46 });
      out += head('はしりだすと…', t, c0 + 0.2, ts + 0.6, C.muted, 48);
      const bO = win(t, ts + 0.9, c1 - 0.2, 0.3);
      out += g(arrowR(70, BC.back, 16), { x: wx + 130 - p, y: wy, r: 180, o: bO });
      out += head('おもりは うしろへ ふれる', t, ts + 0.7, c1 - 0.2, BC.back, 48);
      const gO = prog(t, c1 + 0.2, 0.3);
      if (gO > 0) {
        out += g(arrowR(130, BC.fwd, 20), { x: 700 + p, y: 660, o: gO }) + g(ctext(780, 600, 'くるまは まえへ', { size: 40, w: 900, fill: BC.fwd }), { o: gO });
        out += g(`<line x1="${F1(P.cx + WX0 * P.s)}" y1="${F1(P.fy - 366 * P.s)}" x2="${F1(P.cx + WX0 * P.s)}" y2="${F1(P.fy - 120 * P.s)}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="14 12"/>`, { o: gO });
      }
      out += head('とまった ままで いようと する', t, c1 + 0.2, cueF(1, 0.55), C.blueUi, 46);
      out += head('おもりは とりのこされる', t, cueF(1, 0.55) + 0.1, 1e9, BC.back, 50);
      return out;
    },
    // 3. 走りだすと、風船は前にかたむいた → おもりとは反対の向き →（K）あれれ、はんたい！
    forward(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), ts = c0 + 0.8, x = Math.max(0, t - ts), k = lean(t, ts), th = 24 * k, ph = 20 * k + Math.sin(t * 1.4) * 2;
      let out = vdrive(t, { off: 45 * x * x, th, ph });
      const [bx, by] = balloonAt(P, ph), [wx, wy] = weightAt(P, th), p = pulse(t);
      const fO = prog(t, cueF(0, 0.6), 0.4), wO = prog(t, c1 + 0.2, 0.4);
      out += g(arrowR(70, BC.fwd, 16), { x: bx + 62 + p, y: by - 10, o: fO }) + g(ctext(bx + 110, by - 72, 'まえへ', { size: 42, w: 900, fill: BC.fwd }), { o: fO });
      out += g(arrowR(64, BC.back, 16), { x: wx + 118 - p, y: wy, r: 180, o: wO }) + g(ctext(wx + 40, wy + 92, 'うしろへ', { size: 40, w: 900, fill: BC.back }), { o: wO });
      out += head('ふうせんは まえに かたむいた', t, c0 + 0.3, c1 - 0.2, BC.fwd, 46);
      out += head('おもりとは はんたいの むき', t, c1 + 0.2, 1e9, C.ochre, 48);
      out += kidShow('K', t, 330, 768, { s: 0.6, start: c2 - 0.6, n: 0, side: 'right', size: 40 });
      return out;
    },
    // 4. 空気にも重さがあって、おもりと同じように取り残される → 走りだすと、空気は後ろに寄って、後ろがこみあう
    air(t) {
      const c0 = cue(0), c1 = cue(1), ts = c1 + 0.4, x = Math.max(0, t - ts), k = lean(t, ts), kx = 0.95 * eo(prog(t, ts, 1.6));
      const aO = prog(t, c0 + 0.4, 0.7);
      let out = vdrive(t, { off: 40 * x * x, th: 24 * k, ph: 20 * k + Math.sin(t * 1.4) * 2, kx, air: aO, tint: 0.55 + 0.45 * prog(t, cueF(1, 0.5), 0.6) });
      out += tag(560, 690, 'くるまの なかの くうき', P.cx + 120, P.fy - 220, win(t, c0 + 0.8, c1 - 0.1, 0.3), { col: BC.air, size: 40 });
      out += head('くうきにも おもさが ある', t, c0 + 0.3, cueF(0, 0.5), BC.air, 48);
      out += head('おもりと おなじように とりのこされる', t, cueF(0, 0.5) + 0.1, c1 - 0.2, BC.back, 40);
      out += head('くうきは うしろに よる', t, c1 + 0.2, cueF(1, 0.6), C.blueUi, 48);
      const cO = prog(t, cueF(1, 0.6), 0.4);
      if (cO > 0) out += g(`<ellipse cx="${F1(P.cx - 420 * P.s)}" cy="${F1(P.fy - 186 * P.s)}" rx="${F1(132 * P.s)}" ry="${F1(176 * P.s)}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-dasharray="20 14"/>`, { o: cO });
      out += head('うしろが こみあう', t, cueF(1, 0.6) + 0.1, 1e9, C.blueUi, 52);
      return out;
    },
    // 5. 風船のまわり：後ろからおす力が、前からおす力より強い → 風船は空気よりずっと軽いので、前へ動く
    push(t) {
      const c0 = cue(0), c1 = cue(1), d0 = cueE(0) - c0;
      let out = `<rect width="${W}" height="1920" fill="${BC.cabin}"/><linearGradient id="pushv" x1="0" x2="1"><stop offset="0" stop-color="${BC.air}" stop-opacity="0.5"/><stop offset="0.9" stop-color="${BC.air}" stop-opacity="0.04"/></linearGradient><rect width="${W}" height="1920" fill="url(#pushv)"/>`;
      for (let i = 0; i < 120; i++) {
        const u = Math.pow(rnd(i, 21), 2.1), v = rnd(i, 22);
        out += `<circle cx="${F1(u * W + Math.sin(t * 1.7 + i) * 6)}" cy="${F1(520 + v * 740 + Math.cos(t * 1.3 + i * 2) * 6)}" r="10" fill="${BC.air}" opacity="0.5"/>`;
      }
      const mv = eio(prog(t, cueF(1, 0.55), 1.6)), bx = 480 + 130 * mv + Math.sin(t * 2) * 4, by = 830, KX = 400, KY = 1250;
      const ang = Math.atan2(bx - KX, KY - (by + 150)) / RAD;
      out += `<line x1="${KX}" y1="${KY}" x2="${F1(bx)}" y2="${by + 150}" stroke="#5a5a5a" stroke-width="6"/>`;
      out += g(balloonShape(120, 146), { x: bx, y: by, r: ang * 0.5 });
      const lO = prog(t, c0 + 0.3 * d0, 0.4), rO = prog(t, c0 + 0.5 * d0, 0.4), p = Math.max(0, Math.sin(t * 5)) * 12;
      out += g(arrowR(150, C.blueUi, 34), { x: bx - 340 + p, y: by, o: lO }) + g(ctext(bx - 270, by - 120, 'うしろから', { size: 40, w: 900, fill: C.blueUi }), { o: lO });
      out += g(arrowR(70, C.blueUi, 18), { x: bx + 250 - p * 0.4, y: by, r: 180, o: rO }) + g(ctext(bx + 250, by - 120, 'まえから', { size: 40, w: 900, fill: C.blueUi }), { o: rO });
      out += pop(badge('つよい', { fill: C.blueUi, size: 50 }), t, c0 + 0.75 * d0, bx - 260, by + 120) + pop(badge('よわい', { fill: C.muted, size: 40 }), t, c0 + 0.75 * d0 + 0.3, bx + 240, by + 110);
      out += g(ctext(120, 1210, '← うしろ', { size: 40, w: 900, fill: C.muted }) + ctext(960, 1210, 'まえ →', { size: 40, w: 900, fill: C.muted }), { o: prog(t, 0.4, 0.4) });
      out += head('ふうせんの まわりを みると', t, 0.3, c0 + 0.3 * d0, C.muted, 46);
      out += head('うしろから おす ちからが つよい', t, c0 + 0.3 * d0 + 0.1, c1 - 0.2, C.blueUi, 44);
      out += head('ふうせんは くうきより かるい', t, c1 + 0.2, cueF(1, 0.55), BC.balloonDk, 46);
      const fO = prog(t, cueF(1, 0.55) + 0.3, 0.4);
      if (fO > 0) out += g(arrowR(90, BC.fwd, 20), { x: bx + 140 + Math.max(0, Math.sin(t * 5)) * 10, y: by - 200, o: fO });
      out += head('だから まえへ うごく', t, cueF(1, 0.55) + 0.1, 1e9, BC.fwd, 50);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${BC.sky}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ふうせんは', 92, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('まえへ うごく！', 96, BC.fwd), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(carAll(t, { ph: 20 + Math.sin(t * 1.4) * 2, showW: false }), { s: 0.42 }), t, 0.9, 520, 1150);
    return out;
  },
};
})();
