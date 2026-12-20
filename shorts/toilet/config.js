// トイレ ショート：縦の画面（1080×1920）用に描いた場面。道具（便器とタンクの切った絵・上から見た便器・においのしるし）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const bathV = fy => `<rect width="${W}" height="1920" fill="${TT.wall}"/><rect x="0" y="${fy}" width="${W}" height="${1920 - fy}" fill="${TT.floor}"/><rect x="0" y="${fy}" width="${W}" height="8" fill="${TT.floorDk}"/>`;
// 大きな切った絵の置き場所
const TX = 60, TY = 470, TS = 2.7, tp = (fx, fy) => [TX + fx * TS, TY + fy * TS], TFY = tp(0, 228)[1];

window.SHORT = {
  words: ['ジャーッ', '水がたまって', '水が残る', 'くねっと曲がって', 'トラップ', '5センチから10センチ', '下水', 'ふた', 'くさいにおい', '虫', 'なくなる', '部屋まで'],
  capMax: 11,
  override: {
    // 1. 流すと水は行ってしまうのに、しばらくすると また水がある
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3), FY = 1200, S = 1.5;
      let out = bathV(FY);
      const lever = win(t, c0 + 0.5, c0 + 3.4, 0.4);
      out += g(bowlCut({ cut: false }) + tankCut({ cut: false, flap: lever }), { x: 10, y: FY - 228 * S, s: S });
      const ja = win(t, c0 + 1.0, c0 + 4.2, 0.3);
      out += g(text(0, 0, 'ジャーッ', { size: 76, w: 900, fill: TT.waterDk, extra: `stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke"` }), { x: 230 + Math.sin(t * 40) * 4 * ja, y: 790, o: ja, r: -6 });
      // 上から見た便器
      const IX = 740, IY = 700, R = 230;
      const w = t < c2 ? lerp(1, 0.16, eo(prog(t, c0 + 1.2, 2.4))) : lerp(0.16, 1, eio(prog(t, c2 + 0.8, 4.2)));
      const sw = win(t, c0 + 1.0, c0 + 3.8, 0.5);
      out += `<circle cx="${IX}" cy="${IY}" r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="12"/>` + bowlTop(IX, IY - 6, 1.02, w, { swirl: sw, t });
      out += pop(badge('うえから みた べんき', { fill: C.blueUi, size: 40 }), t, 0.5, IX, 440, { end: c0 + 3.6 });
      out += pop(badge('みずが ながれた', { fill: TT.waterDk, size: 44 }), t, c0 + 3.8, IX, 440, { end: c2 + 4.6 });
      out += pop(badge('また みずが たまって いる！', { fill: C.redUi, size: 44 }), t, c2 + 4.6, 720, 1000);
      const ck = win(t, c2 + 0.4, c3 - 0.2, 0.4);
      out += g(clockIcon(60, prog(t, c2 + 0.6, 4.4) * 2), { x: 220, y: 600, o: ck }) + g(badge('しばらく すると…', { fill: C.ink, size: 36 }), { x: 220, y: 490, o: ck });
      out += kidShow('S', t, 980, 1250, { s: 0.42, start: c0 + 3.4, n: 0, side: 'left', size: 38, look: [-6, -4] });
      out += g(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: `stroke="${TT.wall}" stroke-width="16" paint-order="stroke"` }), { x: 230, y: 580, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 水の出ていく道は くねっと曲がっていて、そこに水がたまる＝トラップ（深さ5〜10センチ）
    trap(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bathV(TFY) + toilet(TX, TY, TS, {}, {}, t);
      const tr = prog(t, c0 + 0.8, 0.5);
      if (tr > 0) {
        out += g(`<path d="${TP.TRAP}" fill="none" stroke="${C.ochre}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="7 6" stroke-dashoffset="${-t * 22}" opacity="${0.95 * tr}"/>`, { x: TX, y: TY, s: TS });
        const k = ((t - c0 - 0.8) * 0.28) % 1, [px, py] = polyAt(TRAP_PTS, k), [qx, qy] = tp(px, py);
        out += `<circle cx="${qx}" cy="${qy}" r="24" fill="${C.ochre}" opacity="${0.35 * tr}" filter="url(#soft)"/><circle cx="${qx}" cy="${qy}" r="12" fill="${C.ochre}" opacity="${tr * Math.min(1, k * 12, (1 - k) * 12)}"/>`;
      }
      const [cx, cy] = tp(206, 126);
      out += tag(cx, cy, 540, 450, 'くねっと まがった みち', win(t, c0 + 1.6, c1 + 0.8, 0.3), { col: C.ochre, size: 44 });
      const [bx, by] = tp(150, 160);
      out += tag(bx, by, 300, 560, 'みずが たまる', win(t, c0 + (cueE(0) - c0) * 0.7, c1 + 0.8, 0.3), { col: TT.waterDk, size: 40 });
      out += pop(badge('トラップ', { fill: C.ochre, size: 66, pad: 50 }), t, c1 + 1.4, 540, 450);
      const dO = prog(t, c1 + 4.4, 0.4);
      if (dO > 0) {
        const [ax, ay] = tp(152, SEAL), [, ay2] = tp(152, 185);
        out += g(`<line x1="${ax - 26}" y1="${ay}" x2="${ax + 26}" y2="${ay}" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/><line x1="${ax - 26}" y1="${ay2}" x2="${ax + 26}" y2="${ay2}" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/>` +
          arrow2(ax, (ay + ay2) / 2, ax, ay + 6, C.red, 7) + arrow2(ax, (ay + ay2) / 2, ax, ay2 - 6, C.red, 7), { o: dO });
        out += tag(ax - 30, (ay + ay2) / 2, 300, 1190, 'ふかさ 5〜10センチ', dO, { col: C.red, size: 40 });
      }
      out += kidShow('K', t, 930, TFY + 4, { s: 0.42, start: c2 - 0.8, n: 0, side: 'left' });
      return out;
    },
    // 3. 先は下水の管。曲がった道の水が ふたになって、においや虫を止める。水がなくなると、においが部屋まで
    role(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${TT.wall}"/>`;
      const under = prog(t, 0.2, 0.6);
      out += `<rect x="0" y="${TFY}" width="${W}" height="${1920 - TFY}" fill="${mix(TT.floor, TT.soil, under)}"/><rect x="0" y="${TFY}" width="${W}" height="8" fill="${TT.floorDk}"/>`;
      const SEW = 'M232 236L232 258Q232 274 250 274L640 274';
      out += g(`<path d="${SEW}" fill="none" stroke="${TT.pipe}" stroke-width="22" stroke-linejoin="round"/><path d="${SEW}" fill="none" stroke="${TT.pipeIn}" stroke-width="16" stroke-linejoin="round"/>`, { x: TX, y: TY, s: TS, o: under });
      const gone = prog(t, c2 + 0.5, 0.8);
      const L = lerp(SEAL, 205, gone);
      out += toilet(TX, TY, TS, { L, id: 'tr' }, {}, t);
      const sm = prog(t, c1 + 0.3, 0.6);
      if (sm > 0) {
        let s = '';
        for (let i = 0; i < 9; i++) {
          const p = (t * 0.085 + i / 9) % 1;
          s += smellMark(SMELL_A, p, sm * (1 - gone) * Math.min(1, p * 10, (1 - p) * 9), i);
          const p2 = (t * 0.06 + i / 9) % 1;
          s += smellMark(SMELL_B, p2, sm * gone * Math.min(1, p2 * 10, (1 - p2) * 8), i);
        }
        for (let i = 0; i < 6; i++) { const p = (t * 0.25 + i / 6) % 1; s += `<path transform="translate(${70 + i * 18 + Math.sin(t * 2 + i) * 6} ${70 - p * 60}) scale(1.6)" d="M -5 0 Q -2.5 -4.5 0 0 T 5 0" fill="none" stroke="${TT.smell}" stroke-width="2.4" stroke-linecap="round" opacity="${gone * prog(t, c2 + 2.4, 0.8) * (1 - p)}"/>`; }
        const [ux, uy] = polyAt(SMELL_B, K_SEAL * (0.95 + Math.sin(t * 1.3) * 0.02) + 0.1 * eio(gone));
        s += g(`<ellipse rx="4.6" ry="3" fill="${C.ink}"/><path d="M -3 -2 L -5 -5 M 0 -3 L 0 -6 M 3 -2 L 5 -5 M -3 2 L -5 5 M 0 3 L 0 6 M 3 2 L 5 5" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`, { x: ux, y: uy, o: prog(t, c1 + 2.6, 0.5) });
        out += g(s, { x: TX, y: TY, s: TS });
      }
      const [sx, sy] = tp(330, 274);
      out += tag(sx, sy - 24, 760, 1180, 'げすいの くだ', win(t, c0 + 0.8, c1 + 0.6, 0.3), { col: C.ink, size: 42 });
      const [mx, my] = tp(232, 222);
      out += tag(mx + 14, my, 770, 1180, 'くさい におい・むし', win(t, c1 + 0.8, c2 + 0.2, 0.3), { col: TT.smell, size: 40 });
      const [wx, wy] = tp(150, SEAL + 8);
      out += tag(wx, wy, 300, 560, 'みずの ふた', win(t, c1 + 1.8, c2 + 0.3, 0.3), { col: TT.waterDk, size: 46 });
      const [kx, ky] = tp(197, 139);
      out += g(cross(0, 0, 0.26, C.red), { x: kx, y: ky, o: win(t, c1 + 2.4, c2 + 0.3, 0.3) });
      out += pop(badge('においや むしを とめる', { fill: TT.waterDk, size: 44 }), t, c1 + 3.4, 540, 450, { end: c2 + 0.1 });
      out += pop(badge('みずが なくなると…', { fill: C.ink, size: 44 }), t, c2 + 0.3, 540, 450, { end: c2 + 2.6 });
      out += pop(badge('においが へやまで！', { fill: TT.smell, size: 50, pad: 40 }), t, c2 + 2.6, 540, 450);
      return out;
    },
  },
  outro(t) {
    let out = bathV(1200) + `<circle cx="540" cy="760" r="240" fill="#fff" stroke="${C.blueUi}" stroke-width="12"/>` + bowlTop(540, 754, 1.06, 1) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'くさい においが', { size: 66, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'あがって こない ように！', { size: 76, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('べんきの なかに てを いれないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
