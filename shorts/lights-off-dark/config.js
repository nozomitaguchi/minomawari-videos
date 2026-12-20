// 電気を消すと暗くなる ショート：縦の画面（1080×1920）用に描いた場面。道具（前から見た部屋・横から見た部屋・あかり・スイッチ・はね返る光）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const BOX = `translate(-45 340) scale(0.86)`;   // 横から見た部屋（本編の座標）を縦の画面へ
const boxG = s => `<g transform="${BOX}">${s}</g>`;

window.SHORT = {
  words: ['まっくら', 'どこへ', '新しい光', '出しつづけて', 'もう出てきません', 'はね返ります', '吸いこまれて', '熱', '外へにげた', '部屋の中'],
  capMax: 11,
  override: {
    // 1. パチッ → まっくら。光は どこへ？
    hook(t) {
      const tOff = cueF(1, 0.3), lit = 1 - prog(t, tOff, 0.12), d = 1 - lit, OX = -420, OY = 300;
      let out = `<rect width="${W}" height="1920" fill="${LO.wall}"/><rect y="${OY + 760}" width="${W}" height="${1920 - OY - 760}" fill="${LO.floor}"/>`;
      out += `<g transform="translate(${OX} ${OY})">${roomFront(lit)}</g>`;
      if (d > 0) out += `<rect width="${W}" height="${OY}" fill="${LO.dark}" opacity="${0.91 * d}"/><rect y="${OY + 1080}" width="${W}" height="${1920 - OY - 1080}" fill="${LO.dark}" opacity="${0.91 * d}"/>`;
      out += dimDef(d);
      const eyes = d > 0.5 ? 'wide' : 'open';
      out += kidDim('S', t, 180, 1250, { s: 0.42, start: -1, n: 1, bubble: false, eyes, look: d > 0.5 ? [0, -2] : [6, -7] });
      out += kidDim('B', t, 360, 1250, { s: 0.42, start: -1, n: 0, side: 'right', size: 40, eyes, look: d > 0.5 ? [0, -2] : [5, -8] });
      out += pop(text(0, 0, 'パチッ', { size: 84, w: 900, fill: LO.rayIn }), t, tOff, 830, 760, { end: tOff + 1.3 });
      const qO = win(t, cue(3) + 0.2, cueE(3) + 0.9, 0.4), LX = 960 + OX, LY = 212 + OY;
      if (qO > 0) {
        [[200, 700], [880, 640], [300, 1000], [820, 1060], [560, 1120]].forEach(([x, y], i) => {
          const k = eo(prog(t, cue(3) + 0.3 + i * 0.15, 0.7));
          out += `<line x1="${LX}" y1="${LY}" x2="${lerp(LX, x, k)}" y2="${lerp(LY, y, k)}" stroke="${LO.rayIn}" stroke-width="7" stroke-dasharray="6 20" stroke-linecap="round" opacity="${0.4 * qO}"/>`;
          out += pop(text(0, 0, '？', { size: 70, w: 900, fill: LO.rayIn }), t, cue(3) + 0.9 + i * 0.15, x, y, { end: cueE(3) + 0.9 });
        });
        out += g(text(0, 0, 'ひかりは どこへ？', { size: 90, w: 900, fill: '#fff6d0' }), { x: 540, y: 880, o: qO, s: lerp(0.92, 1, eo(prog(t, cue(3) + 0.2, 0.5))) });
      }
      return out;
    },
    // 2. 明るいのは、あかりが新しい光を出しつづけているから。スイッチを切ると、もう出てこない
    switch(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tOff = cueF(1, 0.3), on = t < tOff;
      const tau = on ? t : tOff + 0.1 * (1 - Math.exp(-(t - tOff) / 0.1));
      const k = 1 - 0.9 * prog(t, tOff, 0.15);
      out += boxG(roomBox(k) + `<g opacity="${on ? 1 : 0.95}">${pulses(tau, tOff)}</g>` + roomBoxThings(k, on ? 1 : 0));
      out += wallSwitch(900, 1170, on, 1.0) + pressHand(t, tOff, 900, 1190, 0.8);
      out += g(text(0, 0, 'スイッチ', { size: 34, w: 900 }), { x: 900, y: 1262, o: prog(t, 0.3, 0.4) });
      out += pop(text(0, 0, 'パチッ', { size: 72, w: 900, fill: C.redUi }), t, tOff, 900, 1040, { end: tOff + 1.2 });
      out += pop(badge('あたらしい ひかりが つぎつぎ でる', { fill: C.ochre, size: 38 }), t, cue(0) + 0.8, 400, 1180, { end: tOff });
      out += pop(badge('あたらしい ひかりは もう でない', { fill: C.redUi, size: 38 }), t, tOff + 0.3, 400, 1180);
      return out;
    },
    // 3. 残った光は、壁や家具にはね返るたびに吸いこまれて、熱などに変わる。外へにげたのではない
    bounce(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      let b = roomBox(0.1) + roomBoxThings(0.1, 0);
      const L = FEAT_C[FEAT_C.length - 1], ta = cue(0) + 0.3, tb = cueF(1, 0.85);
      const d = L * prog(t, ta, tb - ta), heat = prog(t, cue(3), 0.5);
      const at = dd => polySlice(FEAT, dd, dd + 0.01)[0] || FEAT[FEAT.length - 1];
      FEAT_W.forEach((w, i) => {
        const a = FEAT_C[i], bb = FEAT_C[i + 1]; if (d <= a) return;
        const pts = polySlice(FEAT, a, Math.min(d, bb)); if (pts.length < 2) return;
        const o = 1 - 0.55 * heat;
        b += `<path d="${polyD(pts)}" fill="none" stroke="${LO.ray}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/><path d="${polyD(pts)}" fill="none" stroke="${LO.rayIn}" stroke-width="${w * 0.36}" stroke-linecap="round" opacity="${o}"/>`;
      });
      FEAT_N.forEach(([nx, ny], i) => {
        const th = ta + (tb - ta) * FEAT_C[i + 1] / L, age = t - th; if (age < 0) return;
        const [hx, hy] = FEAT[i + 1], w = FEAT_W[i];
        const rk = clamp(age / 0.6);
        if (rk < 1) b += `<circle cx="${hx}" cy="${hy}" r="${14 + 50 * rk}" fill="none" stroke="${LO.rayIn}" stroke-width="6" opacity="${1 - rk}"/>`;
        for (let j = 0; j < 5; j++) {
          const pk = clamp((age - j * 0.08) / 0.7); if (pk <= 0 || pk >= 1) continue;
          const sp = (j - 2) * 15;
          b += `<circle cx="${hx + nx * 34 * pk - ny * sp}" cy="${hy + ny * 34 * pk + nx * sp}" r="${(3 + w * 0.3) * (1 - pk)}" fill="${LO.ray}"/>`;
        }
        const col = mix(LO.ray, LO.heat, heat);
        b += `<ellipse cx="${hx + nx * 14}" cy="${hy + ny * 14}" rx="${nx ? 12 : 30 + w}" ry="${nx ? 30 + w : 12}" fill="${col}" opacity="${0.75 * clamp(age / 0.5)}"/>`;
        if (heat > 0) b += heatW(hx - nx * 26, hy - ny * 8 + (ny < 0 ? 22 : -18), { h: 64, n: 3, t: t + i, o: prog(t, cue(3) + i * 0.25, 0.4), dir: ny < 0 ? 1 : -1 });
      });
      if (d > 0 && d < L) { const [x, y] = at(d); let seg = FEAT_C.findIndex((c, i) => i > 0 && d <= c) - 1; b += ballG(x, y, LO.rayIn, FEAT_W[Math.max(0, seg)] * 0.6 + 5); }
      out += boxG(b);
      out += pop(badge('スローモーション', { fill: C.blueUi, size: 36 }), t, 0.3, 860, 500, { end: cue(4) - 0.2 });
      const c1 = win(t, cue(1) + 0.2, cue(3) - 0.1, 0.3);
      out += g(card(560, 170) + text(0, -32, 'あたる たびに', { size: 40, w: 900 }) + text(0, 30, 'すこしずつ すいこまれる', { size: 40, w: 900, fill: C.ochre }), { x: 400, y: 1170, o: c1 });
      const c3 = win(t, cue(3) + 0.2, cue(4) - 0.1, 0.3);
      out += g(card(560, 140) + heatW(-214, 34, { h: 60, n: 3, t, s: 1 }) + text(44, 2, 'ねつなどに かわる', { size: 44, w: 900, fill: LO.heat }), { x: 400, y: 1170, o: c3 });
      const c4 = prog(t, cue(4) - 0.1, 0.4);
      if (c4 > 0) {
        out += g(card(760, 170) + text(0, -32, 'そとへ にげたのでは なく', { size: 40, w: 900, fill: C.muted }) + text(0, 30, 'へやの なかで すいこまれた', { size: 44, w: 900, fill: C.ochre }), { x: 450, y: 1170, o: c4 });
        out += g(cross(0, 0, 0.3, C.red), { x: 920, y: 560, o: c4 });
      }
      out += kidShow('B', t, 980, 1250, { s: 0.38, start: cue(1) + 0.6, n: 0, side: 'left', size: 38 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${LO.wall}"/><rect y="1060" width="${W}" height="860" fill="${LO.floor}"/><g transform="translate(-420 300)">${roomFront(0)}</g><rect width="${W}" height="1920" fill="${LO.dark}" opacity="0.6"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ひかりは かべや ものに', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'すいこまれた！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('スイッチは おとなに・くらい なかで あるきまわらないでね', { fill: C.red, size: 26 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
