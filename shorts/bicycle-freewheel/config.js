// 自転車のラチェット ショート：縦の画面（1080×1920）用。道具（roadBg・bike・ratchet・lensView・pawlGeom・wipe・burst）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
// 本編の横長の けしきを、縦の画面へ ずらして置く
const OX = -420, OY = 200;
// のぞきまど（本編は LX, LY の位置）を、縦の画面の まん中へ。0.85 倍
const LS = 0.85, LDX = 540 - LX * LS, LDY = 800 - LY * LS;
const lens = inner => g(lensView(inner), { x: LDX, y: LDY, s: LS });
const LP = (r, a) => { const [x, y] = lp(r, a); return [x * LS + LDX, y * LS + LDY]; };
const WRv = 60;

window.SHORT = {
  words: ['ぴたっと', 'スーッ', 'くるくる', 'ラチェット', '一方通行', 'カチッ', 'いっしょに回ります', 'おし上げて', 'すべるだけ', 'タイヤだけ', '止まったまま'],
  override: {
    // 1. こいで、足を止めても、スーッと進む
    hook(t) {
      const c2 = cue(2), c3 = cue(3);
      const tS = cueF(0, 0.72);
      const rot = HK.w * t, crank = 25 + (HK.w / 1.727) * Math.min(t, tS);
      const scroll = rad(HK.w) * 30 * HK.s * t;
      let out = `<rect width="${W}" height="1920" fill="#bfe3f7"/><rect y="1200" width="${W}" height="720" fill="#d9d2c0"/>`;
      out += g(roadBg(scroll, 770), { x: OX, y: OY });
      const bx = HK.x + OX, by = HK.y + OY;
      out += speedLines(bx - 170, 720, 1, t);
      out += bike(bx, by, HK.s, { rot, crank, rider: true });
      out += burst(880, 560, 'ぴたっ', t, tS, { col: C.redUi, size: 60, end: tS + 1.4 });
      const [px, py] = bikePedal(bx, by, HK.s, crank);
      out += tag(px + 14, py, 790, 1150, 'ペダルは とまって いる', prog(t, cueF(2, 0.42), 0.3), { col: BK.pedD, size: 44 });
      const k2 = prog(t, cueF(2, 0.74), 0.3);
      out += g(arcArrow(bx, by, 168, 196, 318, BK.tireD, 14), { o: k2 });
      out += tag(bx - 96, by + 120, 290, 1230, 'タイヤは くるくる', k2, { col: BK.tireD, size: 44 });
      out += lab(800, 480, 'スーッ', win(t, c2 + 0.2, cueF(2, 0.4), 0.25), { col: C.accent, size: 54 });
      out += pop(bigQ(150), t, c3 + 0.6, 880, 560);
      out += kidShow('B', t, 960, 1215, { s: 0.42, start: 0.3, n: 0, side: 'left', size: 42, look: [-7, -3], end: cueF(2, 0.38) });
      return out;
    },
    // 2. ラチェット：一方通行のしかけ。こぐと 爪が歯に カチッ → タイヤも いっしょに回る
    ratchet(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const t0 = cueF(1, 0.15), tK = t0 + 1.0;
      const aIn = -28 + 18 * eio(prog(t, t0, 1.0)) + WRv * Math.max(0, t - tK), aOut = Math.max(-10, aIn);
      let out = BG('#fff9ee', '#fbefd6');
      const pulse = 0.7 + 0.3 * Math.sin(t * 6);
      out += lens(ratchet(LR, aOut, aIn, { spokes: true, hiPawl: win(t, tK - 0.1, tK + 1.2, 0.2), hiTeeth: win(t, c1 + 0.1, t0 + 0.6, 0.25) * pulse }));
      out += g(arcArrow(LX, LY, LR * 0.31, 110, 250, '#fff', 13), { x: LDX, y: LDY, s: LS, o: prog(t, t0, 0.3) * 0.95 });
      out += g(arcArrow(LX, LY, LR * 0.91, 96, 150, '#fff', 12), { x: LDX, y: LDY, s: LS, o: prog(t, tK, 0.3) * 0.95 });
      out += pop(badge('ラチェット', { fill: C.ink, size: 56, pad: 46 }), t, 0.3, 540, 450, { end: c1 + 0.2 });
      out += lab(540, 1200, '「いっぽうつうこう」の しかけ', win(t, cueF(0, 0.4), c1 + 0.2, 0.3), { col: C.ink, size: 46 });
      // 部品の なまえ
      const pg = pawlGeom(LR, aOut, aIn, 0);
      const tip = [(LX + pg.tip[0]) * LS + LDX, (LY + pg.tip[1]) * LS + LDY];
      const [hx, hy] = LP(0.705, 33);
      const nO = win(t, c1 - 0.1, c2 + 0.2, 0.3);
      out += tag(tip[0] - 16, tip[1] - 14, 860, 450, 'つめ', nO, { col: BK.pawlD, size: 50 });
      out += tag(hx, hy, 230, 450, 'は', nO, { col: BK.tireD, size: 50 });
      out += burst(860, 1180, 'カチッ', t, tK, { col: BK.pawlD, size: 62, end: tK + 1.5 });
      out += lab(470, 1200, 'つめが はに ひっかかる', win(t, tK + 0.2, c2 - 0.1, 0.3), { col: BK.pawlD, size: 44 });
      out += pop(badge('タイヤも いっしょに まわる', { fill: BK.tireD, size: 48, pad: 38 }), t, cueF(2, 0.4), 540, 1200);
      return out;
    },
    // 3. 足を止めると、歯が爪をおし上げて、爪は すべるだけ → タイヤだけ回る
    coast(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const tS = cueF(0, 0.3);
      const aOut = -10 + WRv * (t - tS), aIn = -10 + WRv * (Math.min(t, tS) - tS);
      const st = t > tS;
      let out = BG('#fff9ee', '#fbefd6');
      out += lens(ratchet(LR, aOut, aIn, { spokes: true, hiPawl: win(t, c1 + 0.2, c2 - 0.2, 0.3) * 0.8 }));
      out += g(arcArrow(LX, LY, LR * 0.31, 110, 250, '#fff', 13), { x: LDX, y: LDY, s: LS, o: (1 - prog(t, tS, 0.25)) * 0.95 });
      out += g(arcArrow(LX, LY, LR * 0.91, 96, 150, '#fff', 12), { x: LDX, y: LDY, s: LS, o: 0.95 });
      out += burst(860, 470, 'ぴたっ', t, tS, { col: C.redUi, size: 58, end: tS + 1.3 });
      // いまの ようす（上の左右）
      const row = (x, col, name, state, scol) => g(`<circle cx="-110" cy="0" r="20" fill="${col}"/>` + text(-80, 2, name, { size: 36, w: 900, anchor: 'start' }) + g(badge(state, { fill: scol, size: 34, pad: 24 }), { y: 58 }), { x, y: 0 });
      out += g(card(420, 150) + row(0, BK.ped, 'ペダルがわ', st ? 'とまる' : 'まわる', st ? C.redUi : C.accent), { x: 250, y: 1190, o: prog(t, 0.3, 0.3) });
      out += g(card(420, 150) + row(0, BK.tire, 'タイヤがわ', 'まわる', C.accent), { x: 830, y: 1190, o: prog(t, 0.3, 0.3) });
      const pg = pawlGeom(LR, aOut, aIn, 0);
      const tip = [(LX + pg.tip[0]) * LS + LDX, (LY + pg.tip[1]) * LS + LDY];
      if (st) out += tag(tip[0] + 10, tip[1] - 6, 760, 450, 'はが つめを おしあげる', win(t, c1 + 0.2, cueF(1, 0.6), 0.3), { col: BK.pawlD, size: 42 });
      out += lab(540, 450, 'つめは すべるだけ', win(t, cueF(1, 0.6), c2 - 0.1, 0.3), { col: C.ink, size: 48 });
      out += lab(540, 450, 'タイヤだけ まわる', win(t, c2 + 0.2, cueF(2, 0.5), 0.3), { col: BK.tireD, size: 48 });
      out += lab(540, 450, 'ペダルは とまった まま', prog(t, cueF(2, 0.5), 0.3), { col: BK.pedD, size: 48 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e8f3fb', '#d6e9f6');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('うしろの タイヤに', 72), { x: 540, y: 600, o: prog(t, 0.3, 0.3) });
    out += g(BIG('「いっぽうつうこう」の', 80, BK.tireD), { x: 540, y: 725, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('しかけ！', 100, BK.pawlD), { x: 540, y: 855, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(bike(-150, 40, 2.0, { rot: t * 120, crank: 25, rider: true }), t, 1.0, 560, 1040);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1200);
    return out;
  },
};
})();
