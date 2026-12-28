// コップの みずてき ショート：縦の画面（1080×1920）用に描いた場面。道具（コップ・みずの つぶ・すいじょうき・くうきの はこ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const TY = 1150;
const roomV = () => `<rect width="${W}" height="1920" fill="${CG.wall}"/><rect x="0" y="${TY}" width="${W}" height="${1920 - TY}" fill="${CG.table}"/><rect x="0" y="${TY}" width="${W}" height="14" fill="${CG.tableDk}"/>`;
const capMark = (x, top, o, left = false) => o <= 0 ? '' : g(`<line x1="${x - 20}" y1="${F1(top)}" x2="${x + BX.w + 20}" y2="${F1(top)}" stroke="${CG.cold}" stroke-width="8" stroke-linecap="round"/>` + (left ? ctext(x - 82, top - 22, 'ふくめる', { size: 32, w: 900, fill: CG.cold }) + ctext(x - 82, top + 20, 'りょう', { size: 32, w: 900, fill: CG.cold }) : ctext(x + BX.w / 2, top - 34, 'ふくめる りょう', { size: 38, w: 900, fill: CG.cold })), { o });

window.SHORT = {
  words: ['冷たいジュース', 'コップ', 'びっしょり', 'あな', 'どこから', '目に見えない水', '水蒸気', '水にもどった', 'かぎり', 'あたたかい空気', '冷やされ', 'へって', '水のつぶ', '結露'],
  capMax: 11,
  override: {
    // 1. 冷たいジュースの コップ → しばらく置くと 外がわが びっしょり → 「びしょびしょ！」 → あなは あいていない。どこから？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), d1 = cueE(1) - c1, d3 = cueE(3) - c3;
      let out = roomV();
      const wet = eo(prog(t, c1 + 0.15 * d1, d1 * 0.8));
      out += pop(glass(t, { wet, cold: 1 }), t, 0.1, 420, TY, { s: 1.4 });
      const cO = win(t, c1 - 0.1, cueE(1) + 0.3, 0.3), ca = prog(t, c1, d1) * 360 * 2;
      out += g(`<circle r="70" fill="#fff" stroke="${C.muted}" stroke-width="8"/><line x1="0" y1="0" x2="0" y2="-34" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" transform="rotate(${F1(ca / 12)})"/><line x1="0" y1="0" x2="0" y2="-52" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" transform="rotate(${F1(ca)})"/><circle r="7" fill="${C.ink}"/>`, { x: 860, y: 640, o: cO });
      out += kidShow('S', t, 860, TY, { s: 0.7, start: c2 - 1.2, n: 0, side: 'left', eyes: t < c3 ? 'wide' : null });
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="16" paint-order="stroke"' }), { x: 760, y: 680 + Math.sin(t * 3) * 8, o: prog(t, at(3, 0.45), 0.3) });
      out += head('つめたい ジュースの コップ', t, c0 + 0.2, c1 - 0.1, CG.juiceDk, 48);
      out += head('そとがわが びっしょり！', t, c1 + 0.2, c3 - 0.1, CG.dropLn, 50);
      out += head('コップに あなは あいて いない', t, c3 + 0.1, at(3, 0.45), C.blueUi, 46);
      out += head('この みずは どこから？', t, at(3, 0.45) + 0.1, 1e9, C.ochre, 50);
      return out;
    },
    // 2. 空気の中には 目に見えない水 → 「水蒸気」 → コップの外の水は 水蒸気が 水に もどった もの
    vapor(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d0 = cueE(0) - c0, d2 = cueE(2) - c2;
      let out = roomV();
      const GX = 540, GS = 1.3;
      const vO = prog(t, c0 + 0.4 * d0, 0.6), near = (x, y) => Math.abs(x - GX) < 230 && y > 640;
      out += vapors(t, 34, 70, 540, 1010, 1110, vO, 3, near);
      const mv = prog(t, c2 + 0.3, d2 * 0.6);
      out += g(glass(t, { wet: 0.25 + 0.75 * eo(mv), cold: 1, seed: 2 }), { x: GX, y: TY, s: GS });
      if (mv > 0) for (let i = 0; i < 10; i++) {
        const sd = i % 2 ? 1 : -1, u = clamp(mv * 1.8 - i * 0.08), sx = GX + sd * (300 + rnd(i, 4) * 140), sy = 600 + rnd(i, 6) * 440, ex = GX + sd * 150, ey = 780 + rnd(i, 8) * 300;
        if (u > 0 && u < 1) out += vdot(lerp(sx, ex, eo(u)), lerp(sy, ey, eo(u)), Math.min(1, u * 4), 15);
      }
      const sv = [[150, 640], [930, 700]];
      out += g(sv.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${CG.cold}" stroke-width="6"/>`).join(''), { o: win(t, c1 + 0.3, c2 - 0.1, 0.3) * (0.6 + 0.4 * Math.sin(t * 5)) });
      out += head('くうきの なかに めに みえない みず', t, c0 + 0.3, c1 - 0.1, CG.dropLn, 42);
      out += head('これが「すいじょうき」', t, c1 + 0.2, c2 - 0.1, CG.cold, 54);
      out += head('すいじょうきが みずに もどった', t, c2 + 0.2, 1e9, CG.cold, 46);
      return out;
    },
    // 3. 空気が ふくめる 水蒸気の量には かぎりが ある → あたたかい空気ほど たくさん ふくめる
    table(t) {
      const c0 = cue(0), c1 = cue(1), d0 = cueE(0) - c0;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const BY = 1060, LX = 70, RX = 610;
      const rw = Math.min(4, 1 + Math.floor(prog(t, c0 + 0.2, d0 * 0.7) * 4));
      out += g(airBox(t, LX, BY, 1, 0, rw, { cols: 4 }), { o: prog(t, 0.1, 0.3) });
      out += capMark(LX, BY - BX.h, prog(t, at(0, 0.7), 0.3) * (1 - prog(t, c1, 0.3)));
      const rO = prog(t, c1 + 0.1, 0.4);
      out += g(airBox(t, RX, BY, 0.35, 1, 1, { cols: 4 }), { o: rO });
      out += g(`<line x1="${RX - 20}" y1="${F1(BY - BX.h * 0.35)}" x2="${RX + BX.w + 20}" y2="${F1(BY - BX.h * 0.35)}" stroke="${CG.cold}" stroke-width="8" stroke-linecap="round"/>`, { o: rO });
      out += pop(badge('あたたかい くうき', { fill: '#c9532c', size: 40 }), t, 0.4, LX + BX.w / 2, 1120);
      out += pop(badge('つめたい くうき', { fill: CG.cold, size: 40 }), t, c1 + 0.2, RX + BX.w / 2, 1120);
      out += pop(ctext(0, 0, 'たくさん', { size: 56, w: 900, fill: '#c9532c' }), t, at(1, 0.5), LX + BX.w / 2, 590);
      out += pop(ctext(0, 0, 'すこし', { size: 56, w: 900, fill: CG.cold }), t, at(1, 0.6), RX + BX.w / 2, 840);
      out += head('ふくめる りょうには かぎりが ある', t, c0 + 0.2, c1 - 0.1, C.muted, 42);
      out += head('あたたかい くうきほど たくさん', t, c1 + 0.2, 1e9, '#c9532c', 46);
      return out;
    },
    // 4. 冷たいコップの そばの空気は 冷やされる → ふくめる量が へる → ふくみきれない分が コップの表面で 水のつぶに → 「結露」
    cool(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), d0 = cueE(0) - c0, d1 = cueE(1) - c1, d2 = cueE(2) - c2;
      let out = roomV();
      const GX = 250, GS = 1.2, BXX = 590, BY = 1080;
      const cool = eo(prog(t, c0 + 0.3 * d0, d0 * 0.6)), cap = 1 - 0.5 * eio(prog(t, c1 + 0.2 * d1, d1 * 0.7)), mv = prog(t, c2 + 0.25 * d2, d2 * 0.6);
      out += g(glass(t, { wet: 0.7 * prog(t, c3, 1.2), cold: 1, seed: 4 }), { x: GX, y: TY, s: GS });
      const cw = win(t, c0 + 0.2, c1 + 0.3, 0.3);
      for (let i = 0; i < 3; i++) out += g(`<path d="M 0 0 q 20 -16 40 0 t 40 0 t 40 0" fill="none" stroke="${CG.cold}" stroke-width="7" stroke-linecap="round"/>`, { x: GX + 170 + ((t * 40) % 40), y: 800 + i * 110, o: cw * 0.8 });
      let k = 0;
      out += airBox(t, BXX, BY, cap, cool, 4, { out: (c, r, dx, dy) => {
        const i = k++, u = clamp(mv * 1.6 - i * 0.07), ey = 800 + i * 34, ly = (ey - TY) / GS, ex = GX + (gxw(ly) + 4) * GS - (i % 2) * 6;
        if (u <= 0) return vdot(dx, dy, 1, 22, true);
        const x = lerp(dx, ex, eo(u)), y = lerp(dy, ey, eo(u));
        return u < 1 ? vdot(x, y, 1, lerp(22, 12, u), true) : drop(ex, ey + ((t * 12 + i * 20) % 30), 12);
      } });
      out += capMark(BXX, BY - BX.h * cap, prog(t, c1 + 0.1, 0.3) * (1 - prog(t, c2 + 0.1 * d2, 0.3)), true);
      out += ctext(BXX + BX.w / 2, 1120, 'コップの そばの くうき', { size: 36, w: 900, fill: C.muted });
      out += pop(badge('けつろ', { fill: C.accent, size: 72, pad: 54 }), t, c3 + 0.3, BXX + BX.w / 2, 600);
      out += head('コップに ひやされる', t, c0 + 0.3 * d0, c1 - 0.1, CG.cold, 50);
      out += head('ひえると ふくめる りょうが へる', t, c1 + 0.2, c2 - 0.1, CG.cold, 44);
      out += head('ふくみきれない ぶんが みずの つぶに', t, c2 + 0.2, c3 - 0.1, CG.over, 42);
      out += head('これを「けつろ」と いう', t, c3 + 0.1, 1e9, C.accent, 50);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#eaf4fa"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('くうきの なかの すいじょうきが', 60, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ひえて みずに もどった！', 80, CG.cold), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(glass(t, { wet: 1, seed: 5 }), { s: 0.6 }), t, 0.9, 540, 1240);
    return out;
  },
};
})();
