// ひこうきぐも ショート：縦の画面（1080×1920）用。道具（jet・trail・hexIce・spark・vdot・sootDot・waterDrop・lensView・skyRect）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const SKY = id => skyRect(id, 0, { w: W, h: 1920 });
const HILLS = y => `<path d="M 0 ${y} Q 300 ${y - 60} 600 ${y - 10} T 1080 ${y - 30} L 1080 1920 L 0 1920 Z" fill="#93cf8c"/><path d="M 0 ${y + 70} Q 400 ${y} 800 ${y + 70} T 1080 ${y + 50} L 1080 1920 L 0 1920 Z" fill="#5fae5f"/>`;
const ICE_V = Array.from({ length: 30 }, (_, i) => { const a = rnd(i, 21) * Math.PI * 2, d = Math.sqrt(rnd(i, 22)) * 0.9; return [Math.cos(a) * d, Math.sin(a) * d, 0.55 + rnd(i, 23) * 0.6, rnd(i, 24) * 1.05]; });

window.SHORT = {
  words: ['白い線', 'すーっと', '氷のつぶ', 'けむりではなく', '飛行機雲', 'エンジン', '燃料が燃える', '水蒸気', '目に見えない水のガス', '冷たい空気', '冷やされます', '水のつぶ', 'こおって'],
  override: {
    // 1. 飛行機のうしろに、白い線がのびていく
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      const PY = 600, ps = 0.32, v = 1200 / Math.max(6, cueE(3) - c0), px = -200 + v * (t - c0 - 0.3);
      let out = SKY('skv') + cloud(800 - t * 4, 860, 0.6, '#fff', 0.8) + cloud(250 + t * 3, 950, 0.45, '#fff', 0.7);
      out += HILLS(1100) + house(860, 1120, 0.8) + tree(1000, 1130, 0.8);
      const ex = px + ENG[0] * ps - 6, ey = PY + ENG[1] * ps;
      out += trail(-40, ex, ey, 12) + g(jet(ps), { x: px, y: PY });
      const look = [clamp((px - 400) / 400, -1, 1) * 7, -8];
      out += kidShow('S', t, 230, 1255, { s: 0.42, start: 0.2, n: 0, look, side: 'right', size: 40 });
      out += kidShow('B', t, 420, 1255, { s: 0.42, start: 0.4, n: 1, bubble: false, look });
      const lx = clamp(px - 300, 200, 880);
      out += tag(lx, ey, lx, ey + 120, 'しろい せん', win(t, c2 + 0.7, c3 + 0.5, 0.3), { col: C.blueUi, size: 46 });
      out += pop(bigQ(170), t, c3 + 0.7, 540, 870);
      return out;
    },
    // 2. 白い線を大きくすると、氷のつぶ。けむりではなく「飛行機雲」
    ice(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = SKY('skvi');
      const PY = 470, ps = 0.3, px = 820 + t * 6, ey = PY + ENG[1] * ps;
      out += trail(-40, px + ENG[0] * ps - 6, ey, 12) + g(jet(ps), { x: px, y: PY });
      const LX = 540, LY = 850, R = 280, FX = 420;
      const rk = prog(t, c0 + 0.2, 0.4);
      out += g(`<circle r="28" fill="none" stroke="${C.ink}" stroke-width="6"/>`, { x: FX, y: ey, o: rk, s: Math.max(back(rk), 0.001) });
      const lk = prog(t, c0 + 0.7, 0.5);
      if (lk > 0) {
        out += g(`<line x1="${FX - 26}" y1="${ey + 14}" x2="${LX - R * 0.84}" y2="${LY - R * 0.56}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/><line x1="${FX + 26}" y1="${ey + 14}" x2="${LX + R * 0.84}" y2="${LY - R * 0.56}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>`, { o: lk });
        let inner = '';
        ICE_V.forEach(([ux, uy, k, r0], i) => {
          const x = ux * R + Math.sin(t * 0.5 + i * 1.3) * 12, y = uy * R * 0.9 + Math.cos(t * 0.4 + i * 2.1) * 9, r = 17 + k * 19;
          inner += hexIce(x, y, r, { rot: r0 + t * 0.12 * (i % 2 ? 1 : -1), o: prog(t, c0 + 0.9 + i * 0.03, 0.3) });
          const tw2 = Math.pow(Math.max(0, Math.sin(t * 2.6 + i * 1.9)), 6);
          if (i % 3 === 0) inner += spark(x + r * 0.7, y - r * 0.7, 22, tw2 * prog(t, c0 + 1.6, 0.3));
        });
        out += pop(lensView('lniv', 0, 0, R, inner, { handle: false }), t, c0 + 0.7, LX, LY);
      }
      out += pop(badge('こおりの つぶ', { fill: CT.ice, size: 50, pad: 40 }), t, cueF(0, 0.6), 540, 1200, { end: c1 + 0.2 });
      const s1 = cueF(1, 0.15);
      const smoke = [[-30, 6, 26], [4, -10, 32], [36, 8, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8e979f"/>`).join('');
      out += pop(card(420, 120) + g(smoke, { x: -135, s: 1.0 }) + text(-75, 2, 'けむり', { size: 50, w: 900, anchor: 'start', fill: C.muted }) + g(batsu(32), { x: 150 }), t, s1, 260, 1190, { end: cueF(1, 0.55) });
      out += pop(badge('ひこうきぐも', { fill: CT.ice, size: 62, pad: 48 }), t, cueF(1, 0.62), 540, 1190);
      return out;
    },
    // 3. 氷のもとはエンジンから。燃料が燃えると、水蒸気（目に見えない水のガス）
    exhaust(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = SKY('skve');
      const S = 1.15, PX = 640, PY = 640 + Math.sin(t * 1.4) * 4, EX = PX + ENG[0] * S, EY = PY + ENG[1] * S;
      out += g(jet(S, { flame: prog(t, c1 + 0.2, 0.4) * (0.8 + 0.2 * Math.sin(t * 17)) }), { x: PX, y: PY });
      const gk = prog(t, c1 + 0.6, 0.6);
      if (gk > 0) {
        out += `<linearGradient id="exhv" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${CT.hot}" stop-opacity="0.55"/><stop offset="1" stop-color="${CT.hot}" stop-opacity="0"/></linearGradient>`;
        out += `<path d="M ${EX} ${EY - 20} L ${EX - 420} ${EY - 60} L ${EX - 420} ${EY + 70} L ${EX} ${EY + 20} Z" fill="url(#exhv)" opacity="${gk}"/>`;
        for (let i = 0; i < 30; i++) {
          const u = ((t * 0.26 + rnd(i, 1)) % 1), d = u * 700, sp = 12 + u * 90;
          const x = EX - d, y = EY + (rnd(i, 2) - 0.5) * 2 * sp + Math.sin(t * 2 + i) * 4, o = gk * Math.min(1, u * 12) * Math.pow(1 - u, 0.7);
          out += vdot(x, y, 11, o);
        }
      }
      const ecx = PX + 36 * S, ecy = EY;
      out += g(`<circle r="${74 + Math.sin(t * 5) * 4}" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { x: ecx, y: ecy, o: win(t, c0 + 0.3, c1 + 2.0, 0.3) });
      out += tag(ecx + 30, ecy + 40, 760, 920, 'エンジン', win(t, c0 + 0.4, c1 + 0.1, 0.25), { col: C.ochre, size: 54 });
      out += tag(ecx + 30, ecy + 40, 760, 920, 'ねんりょうが もえる', prog(t, c1 + 0.3, 0.3), { col: C.ochre, size: 48 });
      out += pop(badge('すいじょうき ＝ みえない みずの ガス', { fill: CT.vapor, size: 44, pad: 36 }), t, cueF(1, 0.45), 540, 1190);
      out += g(tag(EX - 300, EY + 20, 260, 470, 'すいじょうき', 1, { col: CT.vapor, size: 46 }), { o: prog(t, cueF(1, 0.45), 0.3) });
      return out;
    },
    // 4. 冷たい空気とまざって冷やされる → 細かいつぶにくっついて水のつぶ → こおって氷のつぶ
    cold(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = BG('#e6f0fb', '#d4e4f6');
      const CX = 540, CY = 820, R = 330;
      out += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#f6fbff" stroke="${C.blueUi}" stroke-width="14"/>`;
      // まわりの つめたい くうき（あおい やじるしが まん中へ）
      const ck = win(t, c0 + 0.3, c1 + 0.6, 0.4);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, f = ((t * 0.5 + i / 6) % 1), r1 = R * lerp(0.95, 0.6, f);
        const x1 = CX + Math.cos(a) * r1, y1 = CY + Math.sin(a) * r1, x2 = CX + Math.cos(a) * (r1 - 70), y2 = CY + Math.sin(a) * (r1 - 70);
        out += g(arrow2(x1, y1, x2, y2, CT.cold, 10), { o: ck * Math.sin(f * Math.PI) });
      }
      const s0 = c1 + 0.4, s1 = cueF(1, 0.6), s2 = c2 + 0.5;
      const pts = [[-130, -110], [120, -130], [-20, 20], [-150, 140], [140, 110]];
      pts.forEach(([dx, dy], i) => {
        const x = CX + dx + Math.sin(t * 1.3 + i) * 10, y = CY + dy + Math.cos(t * 1.1 + i * 2) * 8;
        const gather = eo(prog(t, s0 + i * 0.1, 0.8)), drop = eo(prog(t, s1 + i * 0.1, 0.6)), ice = eo(prog(t, s2 + i * 0.12, 0.5));
        // みずの ガス（あおい つぶ）が、ちいさな つぶ（くろ）に あつまる
        if (drop < 1) for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3 + t * 0.8 + i, d = lerp(70 + 20 * Math.sin(t * 2 + k), 18, gather);
          out += vdot(x + Math.cos(a) * d, y + Math.sin(a) * d, 9, 1 - drop);
        }
        out += sootDot(x, y, 9, prog(t, s0 - 0.6, 0.4) * (1 - drop));
        out += waterDrop(x, y, 40 * Math.max(drop, 0.001), drop * (1 - ice));
        out += hexIce(x, y, 46 * lerp(0.9, 1, ice), { o: ice, rot: i });
      });
      // あつい ガス ＋ つめたい くうき → ひやされる
      out += pop(lab(0, 0, 'つめたい くうきで ひやされる', 1, { col: CT.cold, size: 46, fill: CT.coldSoft }), t, cueF(0, 0.45), 540, 450, { end: c1 + 0.2 });
      out += pop(lab(0, 0, 'ちいさな つぶに くっつく', 1, { col: C.ink, size: 46 }), t, s0, 540, 450, { end: s1 + 0.2 });
      out += pop(badge('みずの つぶ', { fill: CT.vapor, size: 52, pad: 40 }), t, s1 + 0.3, 540, 450, { end: c2 + 0.2 });
      out += pop(badge('こおって こおりの つぶ！', { fill: CT.ice, size: 52, pad: 40 }), t, s2 + 0.4, 540, 450);
      out += pop(g(thermo(150, 0.12, CT.cold), { s: 0.9 }) + text(0, 70, 'とても さむい', { size: 34, w: 900, fill: CT.cold }), t, c0 + 0.2, 960, 1130);
      return out;
    },
  },
  outro(t) {
    let out = SKY('skvo');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('しろい せんは', 72), { x: 540, y: 600, o: prog(t, 0.3, 0.3) });
    out += g(BIG('こおりの つぶで できた', 80, CT.ice), { x: 540, y: 725, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('くも！', 104, CT.ice), { x: 540, y: 855, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(trail(-500, 150 + ENG[0] * 0.3 - 6, ENG[1] * 0.3, 12) + g(jet(0.3), { x: 150 }), t, 1.0, 600, 1030);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1200);
    return out;
  },
};
})();
