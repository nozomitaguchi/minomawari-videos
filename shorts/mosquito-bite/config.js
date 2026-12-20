// 蚊にさされるとかゆい ショート：縦の画面（1080×1920）用に描いた場面。道具（蚊・うで・ふくらみ・皮ふの中・見張り役の細胞・ヒスタミン）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const ZS = 0.75, ZX = -180, ZY = 380, P = (x, y) => [x * ZS + ZX, y * ZS + ZY];

window.SHORT = {
  words: ['蚊', 'ぷくっと', 'かゆく', 'だ液', 'つば', '見張り役', 'ヒスタミン', '血管を広げて', '水分', 'ふくらんで'],
  capMax: 11,
  override: {
    // 1. うでに蚊がとまる → 飛んでいったあと、ぷくっとふくらんで かゆい。蚊はもういないのに
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="#e9f3dc"/><circle cx="160" cy="560" r="220" fill="#dcecc9"/><circle cx="960" cy="1150" r="300" fill="#dcecc9"/>`;
      const AY = 860, LX = 600;
      out += armSide(-120, 980, AY) + `<ellipse cx="1030" cy="${AY + 84}" rx="120" ry="92" fill="${MC.skin}"/>`;
      const bk = eo(prog(t, c1 + 3.4, 1.0));
      out += bumpSide(LX - 74, AY, 78, bk);
      const inK = eo(prog(t, 0.3, 1.3)), outK = eio(prog(t, c1 + 0.2, 1.7));
      if (outK < 1) {
        const fly = inK < 1 || outK > 0 ? 1 : 0;
        const x = lerp(lerp(1250, LX, inK), -260, outK), y = lerp(lerp(450, AY, inK), 420, outK) + (fly ? Math.sin(t * 9) * 12 : 0);
        out += mosqAt(x, y, 1.15, t, { fly, prob: fly ? 0.15 : 1, belly: eo(prog(t, c0 + 1.2, 2.0)) });
      }
      out += g(text(0, 0, 'ぷくっ', { size: 76, w: 900, fill: MC.bumpDk }), { x: LX - 70, y: AY - 160, r: -5, o: win(t, c1 + 3.4, c3 - 0.2, 0.25), s: lerp(0.7, 1, eo(prog(t, c1 + 3.4, 0.4))) });
      const iO = prog(t, c1 + 5.2, 0.3);
      out += itchMark(LX - 270, AY - 70, 1.1, iO * (0.6 + 0.4 * Math.sin(t * 12))) + itchMark(LX + 120, AY - 60, 1.1, iO * (0.6 + 0.4 * Math.cos(t * 12)));
      out += kidShow('S', t, 930, 1250, { s: 0.42, start: c1 + 4.6, n: 0, side: 'left', size: 40 });
      out += g(text(0, 0, 'かは、もう いないのに…', { size: 56, w: 900, fill: C.ochre }), { x: 540, y: 500, o: win(t, c3 + 0.3, cueE(3) + 0.6, 0.3) });
      out += g(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="18" paint-order="stroke"` }), { x: 860, y: 640, o: win(t, c3 + 2.0, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 蚊はだ液を出す → 見張り役の細胞が気づいて ヒスタミン → 血管が広がり水分がしみ出す → ぷくっと ふくらんで かゆい
    alarm(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      const MX = 1000, MY = 400, VY = 750, MR = 160;
      let z = `<rect x="-400" y="-600" width="2800" height="2400" fill="${MC.derLt}"/>` + _derm + g(_derm, { y: 700 });
      const wide = eio(prog(t, c3 + 0.8, 1.6)), vw = lerp(70, 124, wide);
      const vd = `M 560 1300 Q 560 ${VY} 780 ${VY} L 1980 ${VY}`;
      z += `<path d="${vd}" fill="none" stroke="${MC.vline}" stroke-width="${vw + 12}" stroke-linecap="round"/><path d="${vd}" fill="none" stroke="${MC.vessel}" stroke-width="${vw}" stroke-linecap="round"/>`;
      for (let i = 0; i < 9; i++) { const f = ((t * 0.05 + i / 9) % 1); z += rbc(lerp(800, 1980, f), VY + Math.sin(i * 2.1) * vw * 0.22, 14); }
      z += `<path d="M 250 -420 Q 260 120 400 250" fill="none" stroke="${MC.body}" stroke-width="16" stroke-linecap="round"/>`;
      const reach = eo(prog(t, c1 - 0.6, 1.6));
      for (let i = 0; i < 7; i++) { const a = i * 0.9, sx = 410 + Math.cos(a) * 60 + (i % 3) * 36, sy = 270 + Math.sin(a) * 46 + (i % 2) * 40; const tx = MX - 215 + (i % 3) * 30, ty = MY - 80 + i * 26; z += drop(lerp(sx, tx, reach * (0.55 + 0.45 * rnd(i, 41))), lerp(sy, ty, reach * (0.55 + 0.45 * rnd(i, 42))) + Math.sin(t * 2 + i) * 6, 1.25, MC.saliva, MC.salivaDk, prog(t, 0.6 + i * 0.25, 0.3)); }
      const burstT = c2 + 2.4, burst = prog(t, burstT, 1.4), notice = t > c2 + 0.6;
      z += pop(mastCell(t, MR, { burst, eyes: notice ? 'wide' : 'open' }), t, c1 + 0.2, MX, MY);
      if (burst > 0) {
        const sink = eo(prog(t, c3 + 0.2, 1.6));
        for (let i = 0; i < 22; i++) {
          const a = i / 22 * Math.PI * 2 + 0.3, r = 172 + (80 + rnd(i, 51) * 150) * eo(clamp(burst * 1.2 - rnd(i, 52) * 0.2));
          let x = MX + Math.cos(a) * r, y = MY + Math.sin(a) * r * 0.8;
          const tx = 820 + i * 46, ty = VY - vw / 2 - 16 - rnd(i, 53) * 40;
          if (i % 2 === 0) { x = lerp(x, tx, sink); y = lerp(y, ty, sink); }
          z += `<circle cx="${x + Math.sin(t * 3 + i) * 5}" cy="${y + Math.cos(t * 2.6 + i) * 5}" r="13" fill="${MC.hist}" stroke="${MC.histDk}" stroke-width="3" opacity="${clamp(burst * 3)}"/>`;
        }
      }
      const seep = prog(t, c3 + 2.0, 0.5);
      if (seep > 0) for (let i = 0; i < 14; i++) { const f = ((t * 0.35 + i / 14) % 1), x = 840 + i * 74 + Math.sin(i * 5) * 20; z += drop(x, VY - vw / 2 - 10 - f * 150, 1.0 + 0.3 * (i % 2), MC.water, MC.waterDk, seep * Math.sin(f * Math.PI)); }
      let out = `<rect width="${W}" height="1920" fill="${MC.derLt}"/><g transform="translate(${ZX} ${ZY}) scale(${ZS})">${z}</g>`;
      const [dx, dy] = P(430, 300), [mx, my] = P(MX + 116, MY - 106), [ex, ey] = P(MX - 150, MY - 210), [vx, vy] = P(1500, VY);
      out += tag(dx, dy, 260, 520, 'かの だえき', prog(t, c0 + 0.6, 0.4) * (1 - prog(t, c3 - 0.3, 0.3)), { col: MC.salivaDk, size: 42 });
      out += tag(mx, my, 760, 470, 'みはりやくの さいぼう', prog(t, c1 + 1.0, 0.4) * (1 - prog(t, c4 - 0.4, 0.3)), { col: MC.histDk, size: 40 });
      out += pop(text(0, 0, '！', { size: 120, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="14" paint-order="stroke"` }), t, c2 + 0.6, ex, ey, { end: burstT + 1.0 });
      out += pop(badge('ヒスタミン', { fill: MC.histDk, size: 46 }), t, burstT + 0.6, 280, 1090, { end: c4 - 0.3 });
      out += g(text(0, 0, 'けっかん', { size: 36, w: 900, fill: MC.vline }), { x: vx, y: vy - 70, o: prog(t, c1, 0.4) * (1 - prog(t, c3 + 0.4, 0.3)) });
      out += pop(badge('けっかんが ひろがる', { fill: MC.vline, size: 38 }), t, c3 + 1.0, 780, 1090, { end: c4 - 0.3 });
      out += pop(badge('すいぶんが しみだす', { fill: MC.waterDk, size: 38 }), t, c3 + 2.4, 540, 1190, { end: c4 - 0.3 });
      const pO = prog(t, c4 + 0.3, 0.5);
      if (pO > 0) {
        const bk = eo(prog(t, c4 + 0.9, 1.4));
        let c = card(620, 480) + armSide(-270, 270, -10, 110) + bumpSide(0, -10, 86, bk);
        c += g(text(0, 0, 'ぷくっ', { size: 60, w: 900, fill: MC.bumpDk }), { x: -170, y: -150, r: -6, o: prog(t, c4 + 1.2, 0.3) });
        c += itchMark(170, -100, 0.9, prog(t, c4 + 2.4, 0.3) * (0.6 + 0.4 * Math.sin(t * 12)));
        c += text(0, 146, 'ふくらんで、かゆく なる', { size: 40, w: 900, fill: MC.bumpDk }) + g(text(0, 198, '（と かんがえられている）', { size: 32, w: 900, fill: C.muted }), { o: prog(t, c4 + 3.0, 0.4) });
        out += g(c, { x: 540, y: 690, o: pO, s: lerp(0.9, 1, eo(pO)) });
      }
      out += kidShow('S', t, 140, 1250, { s: 0.4, start: cue(5) - 0.9, n: 0, side: 'right', size: 38 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#e9f3dc"/>` + armSide(-120, 1200, 860) + bumpSide(540, 860, 90, 1) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'かの つばに、じぶんの', { size: 60, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'からだが きづく！', { size: 86, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('かかないで、あらって ひやそう', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
